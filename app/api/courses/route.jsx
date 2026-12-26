import { db } from "@/config/db";
import { coursesTable } from "@/config/schema";
import { requireAuthenticatedUser } from "@/lib/auth";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

// Force dynamic rendering — never cache this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ALLOWED_LEVELS = new Set(['beginner', 'intermediate', 'advanced']);

function escapeLikePattern(value) {
    return value.replace(/[\\%_]/g, '\\$&');
}

export async function GET(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { searchParams } = new URL(req.url);
    const courseId = searchParams?.get('courseId');

    const headers = {
        'Cache-Control': 'no-store, max-age=0',
    };

    // courseId=0 means "all published courses" (Explore page) with optional server-side filters
    if (courseId === '0') {
        const search = searchParams.get('search')?.trim() || '';
        const category = searchParams.get('category')?.trim() || '';
        const rawLevel = searchParams.get('level')?.trim().toLowerCase() || '';

        if (rawLevel && rawLevel !== 'all' && !ALLOWED_LEVELS.has(rawLevel)) {
            return NextResponse.json(
                { error: 'Invalid level. Must be beginner, intermediate, or advanced.' },
                { status: 400, headers }
            );
        }

        const conditions = [sql`${coursesTable.courseContent}::jsonb != '{}'::jsonb`];

        if (search) {
            const pattern = `%${escapeLikePattern(search)}%`;
            conditions.push(
                or(
                    ilike(coursesTable.name, pattern),
                    ilike(coursesTable.description, pattern)
                )
            );
        }

        if (category && category.toLowerCase() !== 'all') {
            const categoryPattern = `%${escapeLikePattern(category)}%`;
            conditions.push(ilike(coursesTable.category, categoryPattern));
        }

        if (rawLevel && rawLevel !== 'all') {
            conditions.push(ilike(coursesTable.level, rawLevel));
        }

        const result = await db
            .select()
            .from(coursesTable)
            .where(and(...conditions))
            .orderBy(desc(coursesTable.id));

        return NextResponse.json(result, { headers });
    }

    if (courseId) {
        const result = await db.select().from(coursesTable)
            .where(eq(coursesTable.cid, courseId));
        const course = result[0] ?? null;
        if (!course) {
            return NextResponse.json(null, { headers });
        }
        const isPublished =
            Array.isArray(course.courseContent) && course.courseContent.length > 0;
        if (course.userEmail !== email && !isPublished) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers });
        }
        return NextResponse.json(course, { headers });
    }

    // No courseId — return courses for the current user
    const result = await db.select().from(coursesTable)
        .where(eq(coursesTable.userEmail, email))
        .orderBy(desc(coursesTable.id));
    return NextResponse.json(result, { headers });
}
