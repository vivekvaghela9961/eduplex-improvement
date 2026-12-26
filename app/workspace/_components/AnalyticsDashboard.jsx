"use client"
import CourseImage from '@/components/CourseImage';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser } from '@clerk/nextjs';
import axios from 'axios';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Compass,
    PlayCircle,
    TrendingUp,
    Trophy,
} from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

function AnalyticsDashboard() {
    const { user } = useUser();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        let active = true;
        setLoading(true);
        axios
            .get('/api/analytics')
            .then((res) => {
                if (active) setStats(res.data);
            })
            .catch(() => {
                if (active) setStats(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [user]);

    if (loading) {
        return (
            <div className='space-y-6 mb-10'>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className='rounded-2xl border border-border/60 bg-card p-5 space-y-3'>
                            <Skeleton className='h-9 w-9 rounded-xl' />
                            <Skeleton className='h-7 w-20' />
                            <Skeleton className='h-3.5 w-28' />
                        </div>
                    ))}
                </div>
                <div className='rounded-2xl border border-border/60 bg-card p-5 flex flex-col md:flex-row gap-5'>
                    <Skeleton className='h-40 w-full md:w-72 rounded-xl flex-shrink-0' />
                    <div className='flex-1 space-y-3 py-2'>
                        <Skeleton className='h-4 w-32' />
                        <Skeleton className='h-6 w-2/3' />
                        <Skeleton className='h-2.5 w-full' />
                        <Skeleton className='h-10 w-36 rounded-xl' />
                    </div>
                </div>
            </div>
        );
    }

    if (!stats) return null;

    const totalEnrolled = Number(stats.totalEnrolledCourses) || 0;
    const totalCompleted = Number(stats.totalCompletedChapters) || 0;
    const totalChapters = Number(stats.totalChapters) || 0;
    const overallCompletionRate = Number(stats.overallCompletionRate) || 0;
    const totalQuizAttempts = Number(stats.totalQuizAttempts) || 0;
    const hasQuizScore =
        typeof stats.averageQuizScore === 'number' && !Number.isNaN(stats.averageQuizScore);

    const cards = [
        {
            label: 'Enrolled Courses',
            value: totalEnrolled,
            sublabel: totalEnrolled === 1 ? 'Active course' : 'Active courses',
            icon: BookOpen,
            iconClass: 'text-blue-600 dark:text-blue-400',
            pillClass: 'bg-blue-500/10 border-blue-500/20',
        },
        {
            label: 'Chapters Completed',
            value: `${totalCompleted} / ${totalChapters}`,
            sublabel:
                totalChapters > 0
                    ? `${totalCompleted} finished`
                    : 'No chapters yet',
            icon: CheckCircle2,
            iconClass: 'text-emerald-600 dark:text-emerald-400',
            pillClass: 'bg-emerald-500/10 border-emerald-500/20',
        },
        {
            label: 'Overall Progress',
            value: `${overallCompletionRate}%`,
            sublabel: 'Across enrolled courses',
            progress: overallCompletionRate,
            icon: TrendingUp,
            iconClass: 'text-purple-600 dark:text-purple-400',
            pillClass: 'bg-purple-500/10 border-purple-500/20',
        },
        {
            label: 'Avg. Quiz Score',
            value: hasQuizScore ? `${stats.averageQuizScore}%` : '—',
            sublabel: hasQuizScore
                ? `${totalQuizAttempts} attempt${totalQuizAttempts !== 1 ? 's' : ''}`
                : 'No quizzes yet',
            icon: Trophy,
            iconClass: 'text-amber-600 dark:text-amber-400',
            pillClass: 'bg-amber-500/10 border-amber-500/20',
        },
    ];

    const continueCourse = stats.continueLearning;

    return (
        <div className='space-y-6 mb-10'>
            {/* 4-card stats row */}
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
                {cards.map(({ label, value, sublabel, progress, icon: Icon, iconClass, pillClass }) => (
                    <div
                        key={label}
                        className='rounded-2xl border border-border/60 bg-card p-5 shadow-sm
                            hover:border-primary/30 hover:shadow-md transition-all duration-200 flex flex-col gap-3'
                    >
                        <div className='flex items-center justify-between'>
                            <span className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                                {label}
                            </span>
                            <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${pillClass}`}>
                                <Icon className={`h-4 w-4 ${iconClass}`} />
                            </div>
                        </div>

                        <div>
                            <p className='text-3xl font-black tracking-tight text-foreground tabular-nums'>
                                {value}
                            </p>
                            <p className='mt-0.5 text-xs text-muted-foreground'>{sublabel}</p>
                        </div>

                        {typeof progress === 'number' && (
                            <div className='h-1.5 w-full overflow-hidden rounded-full bg-secondary'>
                                <div
                                    className='h-full rounded-full gradient-primary transition-all duration-500'
                                    style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Continue Learning hero card */}
            {continueCourse ? (
                <div className='relative overflow-hidden rounded-2xl border border-border/60 bg-card p-5 md:p-6 shadow-sm'>
                    <div className='pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple-500/10 blur-3xl' />
                    <div className='relative flex flex-col md:flex-row gap-6 items-start md:items-center'>
                        <div className='relative w-full md:w-72 aspect-video rounded-xl overflow-hidden border border-border/60 flex-shrink-0'>
                            <CourseImage
                                src={continueCourse.bannerImageUrl}
                                alt={continueCourse.name}
                            />
                        </div>

                        <div className='flex-1 min-w-0 space-y-3 w-full'>
                            <div className='flex flex-wrap items-center gap-2'>
                                <span className='inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-300'>
                                    <PlayCircle className='h-3 w-3' />
                                    {continueCourse.progressPercent >= 100
                                        ? 'Recently Completed'
                                        : 'Continue Learning'}
                                </span>
                                {continueCourse.category && (
                                    <span className='rounded-full border border-border/60 bg-secondary/60 px-2.5 py-0.5 text-[11px] font-medium text-foreground/80 truncate max-w-[200px]'>
                                        {continueCourse.category.split(',')[0].trim()}
                                    </span>
                                )}
                                {continueCourse.level && (
                                    <span className='rounded-full border border-border/60 bg-secondary/60 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground capitalize'>
                                        {continueCourse.level}
                                    </span>
                                )}
                            </div>

                            <div>
                                <h2 className='text-xl font-bold text-foreground truncate'>
                                    {continueCourse.name}
                                </h2>
                                {continueCourse.description && (
                                    <p className='mt-1 text-sm text-muted-foreground line-clamp-2'>
                                        {continueCourse.description}
                                    </p>
                                )}
                            </div>

                            <div className='space-y-1.5 max-w-md'>
                                <div className='flex items-center justify-between text-xs'>
                                    <span className='text-muted-foreground'>
                                        {continueCourse.completedCount} / {continueCourse.totalChapters} chapters
                                    </span>
                                    <span className='font-bold text-primary tabular-nums'>
                                        {continueCourse.progressPercent}%
                                    </span>
                                </div>
                                <div className='h-2 w-full overflow-hidden rounded-full bg-secondary'>
                                    <div
                                        className='h-full rounded-full gradient-primary transition-all duration-500'
                                        style={{ width: `${continueCourse.progressPercent}%` }}
                                    />
                                </div>
                            </div>

                            <div className='pt-1'>
                                <Link href={`/course/${continueCourse.cid}`}>
                                    <Button className='rounded-xl px-5 py-5 text-sm font-semibold text-white gradient-primary shadow-md shadow-pink-500/20 hover:shadow-pink-500/40 hover:scale-[1.02] transition-all duration-200'>
                                        {continueCourse.progressPercent >= 100
                                            ? 'Review Course'
                                            : 'Resume Course'}
                                        <ArrowRight className='ml-2 h-4 w-4' />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-dashed border-border/70 bg-secondary/20 p-5'>
                    <div className='flex items-center gap-3.5'>
                        <div className='flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/15 border border-purple-500/25 flex-shrink-0'>
                            <Compass className='h-5 w-5 text-purple-500 dark:text-purple-300' />
                        </div>
                        <div>
                            <h3 className='text-sm font-bold text-foreground'>
                                Start your learning journey
                            </h3>
                            <p className='text-xs text-muted-foreground mt-0.5'>
                                Enroll in a published course or create your own to track progress and quiz scores here.
                            </p>
                        </div>
                    </div>
                    <Link href='/workspace/explore'>
                        <Button variant='outline' className='rounded-xl border-border/70 hover:border-primary/40 flex-shrink-0'>
                            Explore Courses
                            <ArrowRight className='ml-2 h-4 w-4' />
                        </Button>
                    </Link>
                </div>
            )}
        </div>
    );
}

export default AnalyticsDashboard;
