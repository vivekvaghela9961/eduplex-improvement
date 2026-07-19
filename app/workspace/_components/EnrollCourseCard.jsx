"use client"
import { Button } from '@/components/ui/button'
import { PlayCircle, BookOpen } from 'lucide-react'
import CourseImage from '@/components/CourseImage'
import { Progress } from "@/components/ui/progress"
import React from 'react'
import Link from 'next/link'

function EnrollCourseCard({ course, enrollCourse }) {
    const courseJson = course?.courseJson?.course;

    const calculateProgress = () => {
        const completed = enrollCourse?.completedChapters?.length ?? 0;
        const total = course?.courseContent?.length ?? 1;
        return Math.round((completed / total) * 100);
    }

    const progress = calculateProgress();

    return (
        <div className='group relative flex flex-col overflow-hidden rounded-2xl
            border border-border/60 bg-card
            shadow-sm hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/40
            hover:-translate-y-1 transition-all duration-300'>

            {/* Thumbnail */}
            <div className='relative h-44 overflow-hidden bg-secondary'>
                <CourseImage
                    src={course?.bannerImageUrl}
                    alt={courseJson?.name || 'Course thumbnail'}
                />
                <div className='absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent' />

                {/* Progress badge */}
                <div className='absolute bottom-3 right-3 rounded-full bg-black/50 px-2.5 py-1
                    text-xs font-bold text-white backdrop-blur-sm'>
                    {progress}% done
                </div>
            </div>

            {/* Content */}
            <div className='flex flex-1 flex-col gap-3 p-4'>
                <div>
                    <h2 className='font-bold text-base leading-snug text-card-foreground line-clamp-2'>
                        {courseJson?.name}
                    </h2>
                    <p className='mt-1.5 line-clamp-2 text-xs text-muted-foreground leading-relaxed'>
                        {courseJson?.description}
                    </p>
                </div>

                {/* Progress bar */}
                <div className='space-y-1.5'>
                    <div className='flex items-center justify-between text-xs'>
                        <span className='font-medium text-muted-foreground flex items-center gap-1'>
                            <BookOpen className='h-3 w-3' /> Progress
                        </span>
                        <span className='font-bold text-primary'>{progress}%</span>
                    </div>
                    <Progress
                        value={progress}
                        className='h-1.5 bg-secondary [&>div]:gradient-primary [&>div]:rounded-full'
                    />
                </div>

                <Link href={`/workspace/view-course/${course?.cid}`} className='mt-auto'>
                    <Button
                        className='w-full rounded-xl py-4 text-sm font-semibold text-white
                            gradient-primary shadow-md shadow-pink-500/20
                            hover:shadow-pink-500/40 hover:scale-[1.02]
                            transition-all duration-300'
                    >
                        <PlayCircle className='mr-2 h-4 w-4' />
                        Continue Learning
                    </Button>
                </Link>
            </div>
        </div>
    )
}

export default EnrollCourseCard