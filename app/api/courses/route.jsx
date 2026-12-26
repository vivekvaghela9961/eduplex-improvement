import { db } from "@/config/db";
import { coursesTable } from "@/config/schema";
import { requireAuthenticatedUser } from "@/lib/auth";
import { desc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

// Force dynamic rendering — never cache this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { searchParams } = new URL(req.url);
    const courseId = searchParams?.get('courseId');

    const headers = {
        'Cache-Control': 'no-store, max-age=0',
    };

    // courseId=0 means "all published courses" (Explore page)
    if (courseId === '0') {
        const result = await db.select().from(coursesTable)
            .where(sql`${coursesTable.courseContent}::jsonb != '{}'::jsonb`)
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
