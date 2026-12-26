import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import {
    countCompletedChapters,
    generateSingleChapter,
    isChapterGenerated,
    normalizeCourseContentArray,
} from '@/lib/generateChapter';
import { generateCourseContentSchema, parseJsonBody } from '@/lib/validation';
import { and, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function encodeSseEvent(event, payload) {
    return `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
}

export async function POST(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { data, errorResponse: validationError } = await parseJsonBody(
        req,
        generateCourseContentSchema
    );
    if (validationError) return validationError;

    const { courseJson, courseTitle, cousreTitle, courseId } = data;
    const resolvedCourseTitle = courseTitle ?? cousreTitle;

    const existingCourses = await db
        .select()
        .from(coursesTable)
        .where(eq(coursesTable.cid, courseId));

    const existingCourse = existingCourses[0];
    if (!existingCourse) {
        return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }
    if (existingCourse.userEmail !== email) {
        return NextResponse.json(
            { error: 'Forbidden: you do not own this course' },
            { status: 403 }
        );
    }

    const chapters = courseJson.chapters;
    const totalChapters = chapters.length;
    const courseContent = normalizeCourseContentArray(
        existingCourse.courseContent,
        totalChapters
    );

    await db
        .update(coursesTable)
        .set({ generationStatus: 'generating' })
        .where(and(eq(coursesTable.cid, courseId), eq(coursesTable.userEmail, email)));

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
        async start(controller) {
            const send = (event, payload) => {
                controller.enqueue(encoder.encode(encodeSseEvent(event, payload)));
            };

            try {
                const alreadyCompleted = countCompletedChapters(courseContent, totalChapters);
                send('start', {
                    courseId,
                    courseName: resolvedCourseTitle || existingCourse.name,
                    totalChapters,
                    alreadyCompleted,
                });

                for (let index = 0; index < totalChapters; index += 1) {
                    const chapter = chapters[index];

                    if (isChapterGenerated(courseContent[index])) {
                        const completedCount = countCompletedChapters(courseContent, totalChapters);
                        send('chapter_skipped', {
                            chapterIndex: index,
                            chapterName: chapter?.chapterName,
                            completedCount,
                            totalChapters,
                        });
                        continue;
                    }

                    send('progress', {
                        chapterIndex: index,
                        chapterName: chapter?.chapterName,
                        totalChapters,
                        message: `Generating Chapter ${index + 1} of ${totalChapters}...`,
                    });

                    try {
                        const chapterResult = await generateSingleChapter(chapter);
                        courseContent[index] = chapterResult;

                        const completedCount = countCompletedChapters(courseContent, totalChapters);
                        const nextStatus =
                            completedCount >= totalChapters ? 'completed' : 'generating';

                        await db
                            .update(coursesTable)
                            .set({
                                courseContent,
                                generationStatus: nextStatus,
                            })
                            .where(
                                and(
                                    eq(coursesTable.cid, courseId),
                                    eq(coursesTable.userEmail, email)
                                )
                            );

                        send('chapter_complete', {
                            chapterIndex: index,
                            chapterName: chapter?.chapterName,
                            completedCount,
                            totalChapters,
                            percent: Math.round((completedCount / totalChapters) * 100),
                        });
                    } catch (chapterError) {
                        console.error(
                            `SSE chapter ${index} failed for course ${courseId}:`,
                            chapterError
                        );

                        await db
                            .update(coursesTable)
                            .set({ generationStatus: 'failed' })
                            .where(
                                and(
                                    eq(coursesTable.cid, courseId),
                                    eq(coursesTable.userEmail, email)
                                )
                            );

                        send('error', {
                            chapterIndex: index,
                            chapterName: chapter?.chapterName,
                            error: chapterError?.message || 'Chapter generation failed',
                            completedCount: countCompletedChapters(courseContent, totalChapters),
                            totalChapters,
                            generationStatus: 'failed',
                        });
                        return;
                    }

                    // Rate-limit pacing between newly generated chapters
                    if (index < totalChapters - 1) {
                        await new Promise((resolve) => setTimeout(resolve, 4000));
                    }
                }

                const finalCompletedCount = countCompletedChapters(courseContent, totalChapters);
                await db
                    .update(coursesTable)
                    .set({
                        courseContent,
                        generationStatus: 'completed',
                    })
                    .where(
                        and(eq(coursesTable.cid, courseId), eq(coursesTable.userEmail, email))
                    );

                send('complete', {
                    courseId,
                    courseName: resolvedCourseTitle || existingCourse.name,
                    completedCount: finalCompletedCount,
                    totalChapters,
                    generationStatus: 'completed',
                });
            } catch (error) {
                console.error('Critical SSE error in generate-course-content:', error);
                await db
                    .update(coursesTable)
                    .set({ generationStatus: 'failed' })
                    .where(
                        and(eq(coursesTable.cid, courseId), eq(coursesTable.userEmail, email))
                    );

                send('error', {
                    error: error?.message || 'Course generation failed',
                    generationStatus: 'failed',
                });
            } finally {
                controller.close();
            }
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'X-Accel-Buffering': 'no',
        },
    });
}
