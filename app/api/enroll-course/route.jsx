import { db } from "@/config/db";
import { coursesTable, enrollCourseTable } from "@/config/schema";
import { requireAuthenticatedUser } from "@/lib/auth";
import {
    enrollCoursePostSchema,
    enrollCoursePutSchema,
    parseJsonBody,
} from "@/lib/validation";
import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

// Force dynamic rendering — never cache this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;


export async function POST(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { data, errorResponse: validationError } = await parseJsonBody(
        req,
        enrollCoursePostSchema
    );
    if (validationError) return validationError;

    const { courseId } = data;

    const courses = await db.select().from(coursesTable)
        .where(eq(coursesTable.cid, courseId));
    if (courses.length === 0) {
        return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // if Course already enrolled
    const enrolledCourse = await db.select().from(enrollCourseTable)
        .where(and(eq(enrollCourseTable.userEmail, email),
            eq(enrollCourseTable.cid, courseId)));

    if (enrolledCourse.length === 0) {
        try {
            const result = await db.insert(enrollCourseTable)
                .values({
                    cid: courseId,
                    userEmail: email
                }).returning(enrollCourseTable);

            return NextResponse.json(result);
        } catch (error) {
            const code = error?.code || error?.cause?.code;
            if (code === '23505') {
                return NextResponse.json({ resp: 'Already Enrolled' });
            }
            console.error('Failed to enroll in course:', error);
            return NextResponse.json({ error: 'Failed to enroll in course' }, { status: 500 });
        }
    }
    return NextResponse.json({ 'resp': 'Already Enrolled' });
}


export async function GET(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { searchParams } = new URL(req.url);
    const courseId = searchParams?.get('courseId');

    if (courseId) {
        const result = await db.select().from(coursesTable)
            .innerJoin(enrollCourseTable, eq(coursesTable.cid, enrollCourseTable.cid))
            .where(and(eq(enrollCourseTable.userEmail, email),
                eq(enrollCourseTable.cid, courseId)));

        return NextResponse.json(result[0] ?? null);
    }

    const result = await db.select().from(coursesTable)
        .innerJoin(enrollCourseTable, eq(coursesTable.cid, enrollCourseTable.cid))
        .where(eq(enrollCourseTable.userEmail, email))
        .orderBy(desc(enrollCourseTable.id));

    return NextResponse.json(result);
}

export async function PUT(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { data, errorResponse: validationError } = await parseJsonBody(
        req,
        enrollCoursePutSchema
    );
    if (validationError) return validationError;

    const { completedChapter, courseId } = data;

    const result = await db.update(enrollCourseTable).set({
        completedChapters: completedChapter
    }).where(and(eq(enrollCourseTable.cid, courseId),
        eq(enrollCourseTable.userEmail, email)))
        .returning(enrollCourseTable);

    if (result.length === 0) {
        return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 });
    }

    return NextResponse.json(result);
}