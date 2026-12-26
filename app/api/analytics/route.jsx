import { db } from '@/config/db';
import { coursesTable, enrollCourseTable, quizAttemptsTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import { desc, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function getCourseChapterCount(course) {
    if (Array.isArray(course?.courseContent) && course.courseContent.length > 0) {
        return course.courseContent.length;
    }
    const layoutChapters = course?.courseJson?.course?.chapters;
    if (Array.isArray(layoutChapters) && layoutChapters.length > 0) {
        return layoutChapters.length;
    }
    return Number(course?.noOfChapters) || 0;
}

function getValidCompletedCount(completedChapters, chapterCount) {
    if (!Array.isArray(completedChapters)) return 0;
    const unique = new Set(
        completedChapters.filter(
            (idx) => Number.isInteger(idx) && idx >= 0 && (chapterCount === 0 || idx < chapterCount)
        )
    );
    return unique.size;
}

export async function GET() {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const headers = { 'Cache-Control': 'no-store, max-age=0' };

    try {
        const [enrollments, attempts] = await Promise.all([
            db
                .select({
                    enrollCourse: enrollCourseTable,
                    courses: coursesTable,
                })
                .from(enrollCourseTable)
                .innerJoin(coursesTable, eq(coursesTable.cid, enrollCourseTable.cid))
                .where(eq(enrollCourseTable.userEmail, email))
                .orderBy(desc(enrollCourseTable.updatedAt), desc(enrollCourseTable.id)),
            db
                .select()
                .from(quizAttemptsTable)
                .where(eq(quizAttemptsTable.userEmail, email))
                .orderBy(desc(quizAttemptsTable.createdAt)),
        ]);

        let totalChapters = 0;
        let totalCompletedChapters = 0;
        const enrichedEnrollments = enrollments.map((row) => {
            const chapterCount = getCourseChapterCount(row.courses);
            const completedCount = getValidCompletedCount(
                row.enrollCourse?.completedChapters,
                chapterCount
            );
            totalChapters += chapterCount;
            totalCompletedChapters += completedCount;

            const progressPercent =
                chapterCount > 0 ? Math.round((completedCount / chapterCount) * 100) : 0;

            return {
                cid: row.courses.cid,
                name: row.courses?.courseJson?.course?.name || row.courses.name || 'Untitled Course',
                description:
                    row.courses?.courseJson?.course?.description ||
                    row.courses.description ||
                    '',
                bannerImageUrl: row.courses.bannerImageUrl || '/logo.png',
                level: row.courses?.courseJson?.course?.level || row.courses.level || '',
                category:
                    row.courses?.courseJson?.course?.category || row.courses.category || '',
                completedCount,
                totalChapters: chapterCount,
                progressPercent,
                updatedAt: row.enrollCourse.updatedAt,
            };
        });

        const totalEnrolledCourses = enrichedEnrollments.length;
        const overallCompletionRate =
            totalChapters > 0
                ? Math.round((totalCompletedChapters / totalChapters) * 100)
                : 0;

        const validAttempts = attempts.filter(
            (a) => typeof a.totalQuestions === 'number' && a.totalQuestions > 0
        );
        const totalQuizAttempts = validAttempts.length;
        const averageQuizScore =
            totalQuizAttempts > 0
                ? Math.round(
                      (validAttempts.reduce(
                          (sum, a) => sum + a.score / a.totalQuestions,
                          0
                      ) /
                          totalQuizAttempts) *
                          100
                  )
                : null;

        // Pick the most recently updated enrolled course (preferring one still in progress)
        const continueLearning =
            enrichedEnrollments.find((item) => item.progressPercent < 100) ||
            enrichedEnrollments[0] ||
            null;

        return NextResponse.json(
            {
                totalEnrolledCourses,
                totalCompletedChapters,
                totalChapters,
                overallCompletionRate,
                totalQuizAttempts,
                averageQuizScore,
                continueLearning,
            },
            { headers }
        );
    } catch (error) {
        console.error('Failed to load workspace analytics:', error);
        return NextResponse.json(
            { error: 'Failed to load learning analytics' },
            { status: 500, headers }
        );
    }
}
