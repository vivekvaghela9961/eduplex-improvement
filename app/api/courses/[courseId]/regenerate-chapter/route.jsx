import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import {
    countCompletedChapters,
    generateSingleChapter,
    normalizeCourseContentArray,
} from '@/lib/generateChapter';
import { parseJsonBody, regenerateChapterSchema } from '@/lib/validation';
import { and, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req, context) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const params = await context.params;
    const courseId = typeof params?.courseId === 'string' ? params.courseId.trim() : '';
    if (!courseId) {
        return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
    }

    const { data, errorResponse: validationError } = await parseJsonBody(
        req,
        regenerateChapterSchema
    );
    if (validationError) return validationError;

    const { chapterIndex } = data;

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
            { error: 'Course layout has no chapters to regenerate' },
            { status: 400 }
        );
    }

    if (chapterIndex >= chapters.length) {
        return NextResponse.json(
            { error: `chapterIndex ${chapterIndex} is out of range (total ${chapters.length})` },
            { status: 400 }
        );
    }

    const chapterDef = chapters[chapterIndex];
    const totalChapters = chapters.length;

    try {
        const chapter = await generateSingleChapter(chapterDef, {
            includeVideo: Boolean(existingCourse.includeVideo),
        });

        const nextContent = normalizeCourseContentArray(
            existingCourse.courseContent,
            totalChapters
        );
        nextContent[chapterIndex] = chapter;

        const completedCount = countCompletedChapters(nextContent, totalChapters);
        const generationStatus =
            completedCount >= totalChapters
                ? 'completed'
                : existingCourse.generationStatus || 'generating';

        await db
            .update(coursesTable)
            .set({
                courseContent: nextContent,
                generationStatus,
                updatedAt: new Date(),
            })
            .where(and(eq(coursesTable.cid, courseId), eq(coursesTable.userEmail, email)));

        return NextResponse.json({
            chapterIndex,
            chapter,
            completedCount,
            totalChapters,
            generationStatus,
        });
    } catch (error) {
        console.error(`Failed regenerating chapter ${chapterIndex} for course ${courseId}:`, error);
        const status = error?.status || error?.response?.status;
        return NextResponse.json(
            {
                error:
                    status === 429
                        ? 'AI rate limit reached. Wait a few seconds and try again.'
                        : error?.message || 'Failed to regenerate chapter. Existing chapter was kept.',
                chapterIndex,
            },
            { status: status === 429 ? 429 : 500 }
        );
    }
}
