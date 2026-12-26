import { db } from '@/config/db';
import { coursesTable, quizAttemptsTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import { parseJsonBody, quizAttemptSchema } from '@/lib/validation';
import { and, desc, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { data, errorResponse: validationError } = await parseJsonBody(
        req,
        quizAttemptSchema
    );
    if (validationError) return validationError;

    const { courseId, chapterIndex, score, totalQuestions } = data;

    const existingCourses = await db
        .select({ cid: coursesTable.cid })
        .from(coursesTable)
        .where(eq(coursesTable.cid, courseId));

    if (existingCourses.length === 0) {
        return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    try {
        const [attempt] = await db
            .insert(quizAttemptsTable)
            .values({
                cid: courseId,
                userEmail: email,
                chapterIndex,
                score,
                totalQuestions,
            })
            .returning();

        return NextResponse.json({ attempt }, { status: 201 });
    } catch (error) {
        console.error('Failed to save quiz attempt:', error);
        return NextResponse.json(
            { error: 'Failed to save quiz score' },
            { status: 500 }
        );
    }
}

export async function GET(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId')?.trim() || '';
    const rawChapterIndex = searchParams.get('chapterIndex');

    if (!courseId) {
        return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
    }

    const conditions = [
        eq(quizAttemptsTable.cid, courseId),
        eq(quizAttemptsTable.userEmail, email),
    ];

    if (rawChapterIndex !== null && rawChapterIndex !== '') {
        const parsedIdx = Number(rawChapterIndex);
        if (!Number.isInteger(parsedIdx) || parsedIdx < 0) {
            return NextResponse.json({ error: 'Invalid chapterIndex' }, { status: 400 });
        }
        conditions.push(eq(quizAttemptsTable.chapterIndex, parsedIdx));
    }

    const attempts = await db
        .select()
        .from(quizAttemptsTable)
        .where(and(...conditions))
        .orderBy(desc(quizAttemptsTable.createdAt));

    return NextResponse.json({ attempts }, { status: 200 });
}
