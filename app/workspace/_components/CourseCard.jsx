"use client"
import { Button } from '@/components/ui/button';
import ShareCourseButton from '@/components/ShareCourseButton';
import axios from 'axios';
import { BookOpen, Cog, LoaderCircle, Rocket } from 'lucide-react';
import CourseImage from '@/components/CourseImage';
import Link from 'next/link';
import React, { useState } from 'react'
import { toast } from 'sonner';

function CourseCard({ course }) {
    const courseJson = course?.courseJson?.course;
    const [loading, setLoading] = useState(false);

    const onEnrollCourse = async () => {
        try {
            setLoading(true);
            const result = await axios.post('/api/enroll-course', { courseId: course?.cid });
            if (result.data.resp) {
                toast.warning('Already Enrolled!');
                setLoading(false);
                return;
            }
            toast.success('Enrolled successfully!');
            setLoading(false);
        } catch (e) {
            toast.error('Server error, please try again.');
            setLoading(false);
        }
    }

    return (
        <div className='group relative flex flex-col overflow-hidden rounded-2xl
            border border-border/60 bg-card
            shadow-sm hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/40
            hover:-translate-y-1 transition-all duration-300 cursor-pointer'>

            {/* Thumbnail */}
            <div className='relative h-44 overflow-hidden bg-secondary'>
                <CourseImage
                    src={course?.bannerImageUrl}
                    alt={courseJson?.name || 'Course thumbnail'}
                />
                {/* Gradient overlay */}
                <div className='absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent' />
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

                <div className='mt-auto flex items-center justify-between pt-2
                    border-t border-border/50'>
                    <div className='flex items-center gap-1.5 text-xs font-medium text-muted-foreground'>
                        <BookOpen className='h-3.5 w-3.5 text-primary' />
                        <span>{courseJson?.noOfChapters} Chapters</span>
                    </div>

                    {course?.courseContent?.length ? (
                        <div className='flex items-center gap-1.5'>
                            <ShareCourseButton
                                courseId={course?.cid}
                                iconOnly
                                className='h-8 w-8 rounded-lg border-border/60 bg-secondary/40 text-muted-foreground hover:text-foreground hover:border-primary/40'
                            />
                            <Button
                                size='sm'
                                className='h-8 rounded-lg px-3 text-xs font-semibold text-white
                                    gradient-primary shadow-sm shadow-pink-500/20
                                    hover:shadow-pink-500/40 hover:scale-105 transition-all duration-200'
                                onClick={onEnrollCourse}
                                disabled={loading}
                            >
                                {loading
                                    ? <LoaderCircle className='h-3.5 w-3.5 animate-spin' />
                                    : <Rocket className='h-3.5 w-3.5' />
                                }
                                <span className='ml-1.5'>Enroll</span>
                            </Button>
                        </div>
                    ) : (
                        <Link href={'/workspace/edit-course/' + course?.cid}>
                            <Button
                                size='sm'
                                variant='outline'
                                className='h-8 rounded-lg px-3 text-xs font-semibold
                                    border-border/60 hover:border-primary/40 hover:text-primary
                                    transition-all duration-200'
                            >
                                <Cog className='h-3.5 w-3.5' />
                                <span className='ml-1.5'>Generate</span>
                            </Button>
                        </Link>
                    )}
                </div>
            </div>
        </div>
    )
}

export default CourseCard