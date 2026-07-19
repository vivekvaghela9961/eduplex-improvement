import { db } from "@/config/db";
import { coursesTable } from "@/config/schema";
import { currentUser } from "@clerk/nextjs/server";
import { desc, eq, isNotNull, ne, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

// Force dynamic rendering — never cache this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams?.get('courseId');
    const user = await currentUser();

    const headers = {
        'Cache-Control': 'no-store, max-age=0',
    };

    // courseId=0 means "all published courses" (Explore page)
    if (courseId == 0) {
        const result = await db.select().from(coursesTable)
            .where(sql`${coursesTable.courseContent}::jsonb != '{}'::jsonb`)
            .orderBy(desc(coursesTable.id));
        return NextResponse.json(result, { headers });
    }

    if (courseId) {
        const result = await db.select().from(coursesTable)
            .where(eq(coursesTable.cid, courseId));
        return NextResponse.json(result[0] ?? null, { headers });
    }

    // No courseId — return courses for the current user
    const result = await db.select().from(coursesTable)
        .where(eq(coursesTable.userEmail, user.primaryEmailAddress?.emailAddress))
        .orderBy(desc(coursesTable.id));
    return NextResponse.json(result, { headers });
}