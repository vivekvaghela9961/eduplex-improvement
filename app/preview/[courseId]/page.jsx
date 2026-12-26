import CourseImage from '@/components/CourseImage';
import { Button } from '@/components/ui/button';
import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { auth } from '@clerk/nextjs/server';
import { and, eq, sql } from 'drizzle-orm';
import {
    ArrowRight,
    BookOpen,
    ChevronRight,
    Clock,
    Layers,
    Lock,
    TrendingUp,
    Video,
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import React from 'react';

export const dynamic = 'force-dynamic';

async function getPublicCourseOutline(courseId) {
    if (!courseId || typeof courseId !== 'string') return null;

    const rows = await db
        .select({
            cid: coursesTable.cid,
            name: coursesTable.name,
            description: coursesTable.description,
            noOfChapters: coursesTable.noOfChapters,
            includeVideo: coursesTable.includeVideo,
            level: coursesTable.level,
            category: coursesTable.category,
            bannerImageUrl: coursesTable.bannerImageUrl,
            courseJson: coursesTable.courseJson,
        })
        .from(coursesTable)
        .where(
            and(
                eq(coursesTable.cid, courseId),
                sql`${coursesTable.courseContent}::jsonb != '{}'::jsonb`
            )
        )
        .limit(1);

    const row = rows[0];
    if (!row) return null;

    const layout = row.courseJson?.course;
    const rawChapters = Array.isArray(layout?.chapters) ? layout.chapters : [];

    // Strictly public syllabus outline — never leak userEmail or full lesson HTML
    const chapters = rawChapters.map((ch, idx) => ({
        chapterName: ch?.chapterName || `Chapter ${idx + 1}`,
        duration: ch?.duration || '',
        topics: Array.isArray(ch?.topics) ? ch.topics.filter(Boolean) : [],
    }));

    const chapterCount = chapters.length || Number(row.noOfChapters) || 0;
    const level = layout?.level || row.level || 'beginner';

    return {
        cid: row.cid,
        title: layout?.name || row.name || 'Untitled Course',
        description:
            layout?.description ||
            row.description ||
            `A ${chapterCount}-chapter ${level} course syllabus generated on Eduplex.`,
        category: layout?.category || row.category || '',
        level,
        includeVideo: Boolean(row.includeVideo),
        bannerImageUrl: row.bannerImageUrl || '/logo.png',
        chapterCount,
        chapters,
    };
}

export async function generateMetadata({ params }) {
    const { courseId } = await params;
    const course = await getPublicCourseOutline(courseId);

    if (!course) {
        return {
            title: 'Course Not Found | Eduplex',
            description: 'This course syllabus is unavailable or has not been published yet.',
        };
    }

    const ogImage =
        typeof course.bannerImageUrl === 'string' &&
        course.bannerImageUrl.startsWith('https://')
            ? course.bannerImageUrl
            : '/logo.png';

    return {
        title: `${course.title} | Eduplex`,
        description: course.description.slice(0, 160),
        openGraph: {
            title: `${course.title} | Eduplex`,
            description: course.description.slice(0, 160),
            type: 'article',
            images: [{ url: ogImage, width: 1024, height: 576, alt: course.title }],
        },
        twitter: {
            card: 'summary_large_image',
            title: `${course.title} | Eduplex`,
            description: course.description.slice(0, 160),
            images: [ogImage],
        },
    };
}

export default async function PublicCoursePreviewPage({ params }) {
    const { courseId } = await params;
    const [{ userId }, course] = await Promise.all([
        auth(),
        getPublicCourseOutline(courseId),
    ]);

    if (!course) {
        notFound();
    }

    const totalTopics = course.chapters.reduce((sum, ch) => sum + ch.topics.length, 0);
    const categories = course.category
        ? course.category
              .split(',')
              .map((c) => c.trim())
              .filter(Boolean)
        : [];

    const isSignedIn = Boolean(userId);
    const primaryHref = isSignedIn
        ? `/workspace/view-course/${course.cid}`
        : `/sign-in?redirect_url=${encodeURIComponent(
              `/workspace/view-course/${course.cid}`
          )}`;
    const primaryLabel = isSignedIn
        ? 'Open in Workspace'
        : 'Sign in to Enroll & Start Learning';

    return (
        <div className='min-h-screen bg-background text-foreground'>
            {/* Public Top Nav */}
            <header className='sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl'>
                <div className='mx-auto flex h-16 max-w-6xl items-center justify-between px-6'>
                    <Link href='/' className='flex items-center gap-2.5'>
                        <img
                            src='/logo.png'
                            alt='Eduplex logo'
                            className='h-8 w-8 rounded-lg object-contain'
                        />
                        <span className='text-lg font-extrabold tracking-tight gradient-text'>
                            EDUPLEX
                        </span>
                    </Link>

                    <div className='flex items-center gap-3'>
                        {isSignedIn ? (
                            <Link
                                href={`/workspace/view-course/${course.cid}`}
                                className='inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold text-white gradient-primary shadow-md shadow-purple-500/25 hover:opacity-95 transition-opacity'
                            >
                                Open Workspace
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href='/sign-in'
                                    className='hidden sm:inline-flex items-center rounded-full border border-border/70 px-4 py-1.5 text-sm font-medium text-foreground/80 hover:border-primary/40 hover:text-foreground transition-colors'
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href={primaryHref}
                                    className='inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold text-white gradient-primary shadow-md shadow-purple-500/25 hover:opacity-95 transition-opacity'
                                >
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className='mx-auto max-w-6xl px-6 py-10 md:py-14 space-y-12'>
                {/* Hero Section */}
                <section className='relative overflow-hidden rounded-3xl border border-border/60 bg-card p-6 md:p-10 shadow-sm'>
                    <div className='pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-purple-600/15 blur-[90px]' />
                    <div className='pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-pink-600/10 blur-[90px]' />

                    <div className='relative flex flex-col lg:flex-row gap-8 lg:gap-10 items-start'>
                        <div className='flex-1 space-y-5'>
                            <div className='flex flex-wrap items-center gap-2'>
                                <span className='rounded-full border border-purple-500/35 bg-purple-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-200'>
                                    Course Preview
                                </span>
                                {course.level && (
                                    <span className='rounded-full border border-border/60 bg-secondary/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-foreground/80 capitalize'>
                                        {course.level}
                                    </span>
                                )}
                                {categories.slice(0, 3).map((cat) => (
                                    <span
                                        key={cat}
                                        className='rounded-full border border-border/60 bg-secondary/40 px-3 py-1 text-[11px] font-medium text-muted-foreground'
                                    >
                                        {cat}
                                    </span>
                                ))}
                                {course.includeVideo && (
                                    <span className='inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300'>
                                        <Video className='h-3 w-3' />
                                        Includes Curated Videos
                                    </span>
                                )}
                            </div>

                            <h1 className='text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground leading-tight'>
                                {course.title}
                            </h1>

                            <p className='text-base text-muted-foreground leading-relaxed max-w-2xl'>
                                {course.description}
                            </p>

                            {/* Quick Stats */}
                            <div className='flex flex-wrap gap-3 pt-1'>
                                <div className='inline-flex items-center gap-2 rounded-xl border border-border/60 bg-secondary/40 px-3.5 py-2 text-xs font-semibold text-foreground'>
                                    <BookOpen className='h-4 w-4 text-purple-500 dark:text-purple-400' />
                                    {course.chapterCount} Chapters
                                </div>
                                <div className='inline-flex items-center gap-2 rounded-xl border border-border/60 bg-secondary/40 px-3.5 py-2 text-xs font-semibold text-foreground'>
                                    <Layers className='h-4 w-4 text-pink-500 dark:text-pink-400' />
                                    {totalTopics} Topics
                                </div>
                                <div className='inline-flex items-center gap-2 rounded-xl border border-border/60 bg-secondary/40 px-3.5 py-2 text-xs font-semibold text-foreground capitalize'>
                                    <TrendingUp className='h-4 w-4 text-emerald-500 dark:text-emerald-400' />
                                    {course.level}
                                </div>
                            </div>

                            {/* Primary CTA */}
                            <div className='flex flex-wrap items-center gap-3 pt-2'>
                                <Link href={primaryHref}>
                                    <Button className='rounded-xl px-7 py-6 text-sm font-bold text-white gradient-primary shadow-lg shadow-purple-500/25 hover:scale-[1.03] transition-transform'>
                                        {primaryLabel}
                                        <ArrowRight className='ml-2 h-4 w-4' />
                                    </Button>
                                </Link>
                                <Link href='/workspace/explore'>
                                    <Button
                                        variant='outline'
                                        className='rounded-xl px-5 py-6 text-sm font-semibold border-border/70 bg-secondary/40 hover:bg-secondary'
                                    >
                                        Explore More Courses
                                    </Button>
                                </Link>
                            </div>
                        </div>

                        {/* 16:9 Banner */}
                        <div className='relative w-full lg:w-[380px] aspect-video rounded-2xl overflow-hidden border border-border/60 shadow-xl flex-shrink-0 bg-secondary'>
                            <CourseImage
                                src={course.bannerImageUrl}
                                alt={course.title}
                            />
                            <div className='absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none' />
                        </div>
                    </div>
                </section>

                {/* Read-only Course Syllabus */}
                <section className='space-y-6'>
                    <div className='flex flex-wrap items-end justify-between gap-4 border-b border-border/60 pb-4'>
                        <div>
                            <h2 className='text-2xl font-black text-foreground flex items-center gap-2.5'>
                                <BookOpen className='h-6 w-6 text-purple-500 dark:text-purple-400' />
                                Course Syllabus
                            </h2>
                            <p className='mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground'>
                                <Lock className='h-3.5 w-3.5' />
                                Full lessons, AI Tutor, and quizzes unlock after signing in.
                            </p>
                        </div>
                        <span className='text-xs font-semibold uppercase tracking-wider text-primary'>
                            {course.chapterCount} Chapters · {totalTopics} Topics
                        </span>
                    </div>

                    <div className='space-y-4'>
                        {course.chapters.map((chapter, idx) => (
                            <div
                                key={idx}
                                className='rounded-2xl border border-border/60 bg-card overflow-hidden'
                            >
                                <div className='flex items-start gap-4 p-5 border-b border-border/60'>
                                    <div className='flex h-9 w-9 items-center justify-center rounded-xl gradient-primary text-sm font-black text-white flex-shrink-0 shadow-md shadow-purple-500/25'>
                                        {idx + 1}
                                    </div>
                                    <div className='min-w-0 flex-1'>
                                        <h3 className='text-lg font-bold text-foreground leading-snug'>
                                            {chapter.chapterName}
                                        </h3>
                                        <div className='mt-1 flex flex-wrap items-center gap-4 text-xs text-muted-foreground'>
                                            {chapter.duration && (
                                                <span className='inline-flex items-center gap-1'>
                                                    <Clock className='h-3.5 w-3.5' />
                                                    {chapter.duration}
                                                </span>
                                            )}
                                            <span>{chapter.topics.length} topics</span>
                                        </div>
                                    </div>
                                    {!isSignedIn && (
                                        <span className='inline-flex items-center gap-1 rounded-full border border-border/60 bg-secondary/50 px-2.5 py-1 text-[11px] font-medium text-muted-foreground flex-shrink-0'>
                                            <Lock className='h-3 w-3' />
                                            Preview
                                        </span>
                                    )}
                                </div>

                                {chapter.topics.length > 0 && (
                                    <ul className='p-4 grid gap-2 sm:grid-cols-2'>
                                        {chapter.topics.map((topic, tIdx) => (
                                            <li
                                                key={tIdx}
                                                className='flex items-center gap-2.5 rounded-xl border border-border/50 bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground/80'
                                            >
                                                <ChevronRight className='h-4 w-4 text-purple-500/80 dark:text-purple-400/80 flex-shrink-0' />
                                                <span className='truncate'>{topic}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Bottom CTA */}
                <section className='rounded-3xl border border-purple-500/25 bg-gradient-to-r from-purple-500/15 via-pink-500/10 to-indigo-500/15 p-8 text-center space-y-4'>
                    <h2 className='text-2xl font-black text-foreground'>
                        {isSignedIn ? 'Continue this course in your workspace' : 'Ready to start learning?'}
                    </h2>
                    <p className='mx-auto max-w-lg text-sm text-muted-foreground'>
                        {isSignedIn
                            ? 'Jump into full interactive lessons, AI Chapter Tutor, chapter quizzes, and completion certificates.'
                            : 'Sign in to unlock full interactive lessons, curated YouTube videos, an AI Chapter Tutor, auto-generated quizzes, and your completion certificate.'}
                    </p>
                    <Link href={primaryHref} className='inline-block pt-1'>
                        <Button className='rounded-xl px-8 py-6 text-sm font-bold text-white gradient-primary shadow-lg shadow-purple-500/25 hover:scale-[1.03] transition-transform'>
                            {primaryLabel}
                            <ArrowRight className='ml-2 h-4 w-4' />
                        </Button>
                    </Link>
                </section>
            </main>
        </div>
    );
}
