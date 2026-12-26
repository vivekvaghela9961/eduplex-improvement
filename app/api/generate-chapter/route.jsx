import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import {
    countCompletedChapters,
    generateSingleChapter,
    normalizeCourseContentArray,
} from '@/lib/generateChapter';
import { generateChapterSchema, parseJsonBody } from '@/lib/validation';
import { and, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { data, errorResponse: validationError } = await parseJsonBody(
        req,
        generateChapterSchema
    );
    if (validationError) return validationError;

    const { courseId, chapterIndex } = data;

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

    const chapters = existingCourse?.courseJson?.course?.chapters;
    if (!Array.isArray(chapters) || chapters.length === 0) {
        return NextResponse.json(
            { error: 'Course layout has no chapters to generate' },
            { status: 400 }
        );
    }

    if (chapterIndex >= chapters.length) {
        return NextResponse.json(
            { error: `chapterIndex ${chapterIndex} is out of range (total ${chapters.length})` },
            { status: 400 }
        );
    }

    const chapter = chapters[chapterIndex];
    const totalChapters = chapters.length;

    await db
        .update(coursesTable)
        .set({ generationStatus: 'generating' })
        .where(and(eq(coursesTable.cid, courseId), eq(coursesTable.userEmail, email)));

    try {
        const chapterResult = await generateSingleChapter(chapter);

        const nextContent = normalizeCourseContentArray(
            existingCourse.courseContent,
            totalChapters
        );
        nextContent[chapterIndex] = chapterResult;

        const completedCount = countCompletedChapters(nextContent, totalChapters);
        const generationStatus = completedCount >= totalChapters ? 'completed' : 'generating';

        await db
            .update(coursesTable)
            .set({
                courseContent: nextContent,
                generationStatus,
            })
            .where(and(eq(coursesTable.cid, courseId), eq(coursesTable.userEmail, email)));

        return NextResponse.json({
            courseId,
            chapterIndex,
            chapterName: chapter?.chapterName,
            chapterResult,
            completedCount,
            totalChapters,
            generationStatus,
        });
    } catch (error) {
        console.error(`Failed generating chapter ${chapterIndex} for course ${courseId}:`, error);

        await db
            .update(coursesTable)
            .set({ generationStatus: 'failed' })
            .where(and(eq(coursesTable.cid, courseId), eq(coursesTable.userEmail, email)));

        const status = error?.status || error?.response?.status;
        return NextResponse.json(
            {
                error:
                    status === 429
                        ? 'AI rate limit reached. Wait a few seconds and resume.'
                        : error?.message || 'Failed to generate chapter',
                chapterIndex,
                chapterName: chapter?.chapterName,
                generationStatus: 'failed',
            },
            { status: status === 429 ? 429 : 500 }
        );
    }
}
