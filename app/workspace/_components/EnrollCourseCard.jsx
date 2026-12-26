"use client"
import CertificateModal from '@/components/CertificateModal'
import { Button } from '@/components/ui/button'
import { getCertificateId, getCourseCompletion } from '@/lib/certificate'
import { useUser } from '@clerk/nextjs'
import { Award, PlayCircle, BookOpen } from 'lucide-react'
import CourseImage from '@/components/CourseImage'
import { Progress } from "@/components/ui/progress"
import React, { useState } from 'react'
import Link from 'next/link'

function EnrollCourseCard({ course, enrollCourse }) {
    const courseJson = course?.courseJson?.course;
    const { user } = useUser();
    const [certificateOpen, setCertificateOpen] = useState(false);

    const { progress, isCompleted } = getCourseCompletion(course, enrollCourse);
    const learnerName =
        user?.fullName ||
        [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
        user?.primaryEmailAddress?.emailAddress ||
        'Eduplex Learner';
    const certificateId = getCertificateId(
        course?.cid,
        user?.primaryEmailAddress?.emailAddress
    );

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
                <div className={`absolute bottom-3 right-3 rounded-full px-2.5 py-1
                    text-xs font-bold text-white backdrop-blur-sm ${
                        isCompleted ? 'bg-emerald-600/85' : 'bg-black/50'
                    }`}>
                    {isCompleted ? '100% Completed' : `${progress}% done`}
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

                <div className='mt-auto flex flex-col gap-2'>
                    {isCompleted && (
                        <Button
                            type='button'
                            variant='outline'
                            onClick={() => setCertificateOpen(true)}
                            className='w-full rounded-xl py-4 text-sm font-semibold
                                border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300
                                hover:bg-amber-500/20 hover:border-amber-400/60 transition-all duration-200'
                        >
                            <Award className='mr-2 h-4 w-4' />
                            View Certificate
                        </Button>
                    )}

                    <Link href={`/workspace/view-course/${course?.cid}`}>
                        <Button
                            className='w-full rounded-xl py-4 text-sm font-semibold text-white
                                gradient-primary shadow-md shadow-pink-500/20
                                hover:shadow-pink-500/40 hover:scale-[1.02]
                                transition-all duration-300'
                        >
                            <PlayCircle className='mr-2 h-4 w-4' />
                            {isCompleted ? 'Review Course' : 'Continue Learning'}
                        </Button>
                    </Link>
                </div>
            </div>

            {isCompleted && (
                <CertificateModal
                    open={certificateOpen}
                    onOpenChange={setCertificateOpen}
                    learnerName={learnerName}
                    courseTitle={courseJson?.name || course?.name}
                    courseCategory={courseJson?.category || course?.category}
                    courseLevel={courseJson?.level || course?.level}
                    completionDate={enrollCourse?.updatedAt}
                    certificateId={certificateId}
                    course={course}
                    enrollCourse={enrollCourse}
                />
            )}
        </div>
    )
}

export default EnrollCourseCard