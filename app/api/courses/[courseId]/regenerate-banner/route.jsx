import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import { generateAndUploadBanner } from '@/lib/banner';
import { regenerateBannerSchema } from '@/lib/validation';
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

    // Allow empty body (no customPrompt) while rejecting malformed JSON or invalid fields
    let rawBody = {};
    try {
        const text = await req.text();
        rawBody = text.trim() ? JSON.parse(text) : {};
    } catch {
        return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    const parsed = regenerateBannerSchema.safeParse(rawBody);
    if (!parsed.success) {
        const details = parsed.error.issues.map((issue) => ({
            field: issue.path.join('.') || 'body',
            message: issue.message,
        }));
        return NextResponse.json(
            { error: details[0]?.message || 'Invalid request payload', details },
            { status: 400 }
        );
    }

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

    const courseLayout = existingCourse?.courseJson?.course;
    const bannerPrompt =
        parsed.data.customPrompt ||
        courseLayout?.bannerImagePrompt ||
        `Create a modern, 3D digital illustration representing the course "${existingCourse.name || 'Learning Course'}"${existingCourse.category ? ` in ${existingCourse.category}` : ''}. Vibrant blues, purples, and oranges, clean educational aesthetic.`;

    try {
        const bannerImageUrl = await generateAndUploadBanner(bannerPrompt, courseId);

        await db
            .update(coursesTable)
            .set({ bannerImageUrl, updatedAt: new Date() })
            .where(and(eq(coursesTable.cid, courseId), eq(coursesTable.userEmail, email)));

        return NextResponse.json({ courseId, bannerImageUrl });
    } catch (error) {
        console.error(`Failed regenerating banner for course ${courseId}:`, error?.message || error);
        return NextResponse.json(
            { error: 'Failed to regenerate banner image. Your existing banner was kept.' },
            { status: 500 }
        );
    }
}
