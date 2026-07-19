"use client"
import axios from 'axios'
import React, { useEffect, useState } from 'react'
import EnrollCourseCard from './EnrollCourseCard';
import { PlayCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function EnrollCourseList() {
    const [enrolledCourseList, setEnrolledCourseList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        GetEnrolledCourse();
    }, [])

    const GetEnrolledCourse = async () => {
        setLoading(true);
        try {
            const result = await axios.get('/api/enroll-course', {
                headers: { 'Cache-Control': 'no-cache' }
            });
            setEnrolledCourseList(result.data);
        } catch (e) {
            console.error('Failed to fetch enrolled courses:', e);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className='mb-10'>
                <div className='flex items-center gap-2 mb-4'>
                    <PlayCircle className='h-5 w-5 text-primary' />
                    <h2 className='text-xl font-bold text-foreground'>Continue Learning</h2>
                </div>
                <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'>
                    {[0, 1, 2].map((i) => (
                        <div key={i} className='rounded-2xl border border-border/60 overflow-hidden'>
                            <Skeleton className='h-44 w-full' />
                            <div className='p-4 space-y-3'>
                                <Skeleton className='h-4 w-3/4' />
                                <Skeleton className='h-3 w-full' />
                                <Skeleton className='h-8 w-full' />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (!enrolledCourseList?.length) return null;

    return (
        <div className='mb-10'>
            <div className='flex items-center gap-2 mb-4'>
                <PlayCircle className='h-5 w-5 text-primary' />
                <div>
                    <h2 className='text-xl font-bold text-foreground'>Continue Learning</h2>
                    <p className='text-sm text-muted-foreground mt-0.5'>
                        Pick up where you left off
                    </p>
                </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'>
                {enrolledCourseList?.map((course, index) => (
                    <EnrollCourseCard
                        course={course?.courses}
                        enrollCourse={course?.enrollCourse}
                        key={index}
                    />
                ))}
            </div>
        </div>
    )
}

export default EnrollCourseList