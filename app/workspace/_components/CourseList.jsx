"use client"
import { Button } from '@/components/ui/button';
import Image from 'next/image'
import React, { useEffect, useState } from 'react'
import AddNewCourseDialog from './AddNewCourseDialog';
import axios from 'axios';
import { useUser } from '@clerk/nextjs';
import CourseCard from './CourseCard';
import { BookPlus, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function CourseList() {
    const [courseList, setCourseList] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useUser();

    useEffect(() => {
        user && GetCourseList();
    }, [user])

    const GetCourseList = async () => {
        setLoading(true);
        const result = await axios.get('/api/courses')
        setCourseList(result.data);
        setLoading(false);
    }

    return (
        <div>
            <div className='flex items-center justify-between mb-4'>
                <div>
                    <h2 className='text-xl font-bold text-foreground'>My Courses</h2>
                    <p className='text-sm text-muted-foreground mt-0.5'>
                        Courses you've created
                    </p>
                </div>
                {courseList.length > 0 && (
                    <AddNewCourseDialog>
                        <Button
                            size='sm'
                            className='rounded-xl px-4 py-4 text-xs font-semibold text-white
                                gradient-primary shadow-sm shadow-pink-500/20
                                hover:shadow-pink-500/40 hover:scale-105 transition-all duration-200'
                        >
                            <Sparkles className='mr-1.5 h-3.5 w-3.5' />
                            New Course
                        </Button>
                    </AddNewCourseDialog>
                )}
            </div>

            {loading ? (
                <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'>
                    {[0, 1, 2].map((i) => (
                        <div key={i} className='rounded-2xl border border-border/60 overflow-hidden'>
                            <Skeleton className='h-44 w-full' />
                            <div className='p-4 space-y-3'>
                                <Skeleton className='h-4 w-3/4' />
                                <Skeleton className='h-3 w-full' />
                                <Skeleton className='h-3 w-2/3' />
                                <Skeleton className='h-8 w-24' />
                            </div>
                        </div>
                    ))}
                </div>
            ) : courseList?.length === 0 ? (
                <div className='flex flex-col items-center justify-center gap-4 rounded-2xl
                    border border-dashed border-border/80 bg-secondary/30 py-16 text-center'>
                    <div className='flex h-16 w-16 items-center justify-center rounded-2xl
                        bg-secondary border border-border/60'>
                        <Image src={'/online-education.png'} alt='Edu' width={40} height={40} />
                    </div>
                    <div>
                        <h3 className='font-bold text-foreground'>No courses yet</h3>
                        <p className='mt-1 text-sm text-muted-foreground max-w-xs'>
                            Create your first AI-generated course and start your learning journey.
                        </p>
                    </div>
                    <AddNewCourseDialog>
                        <Button
                            className='rounded-xl px-6 py-5 text-sm font-semibold text-white
                                gradient-primary shadow-md shadow-pink-500/20
                                hover:shadow-pink-500/40 hover:scale-[1.02] transition-all duration-300'
                        >
                            <BookPlus className='mr-2 h-4 w-4' />
                            Create Your First Course
                        </Button>
                    </AddNewCourseDialog>
                </div>
            ) : (
                <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'>
                    {courseList?.map((course, index) => (
                        <CourseCard course={course} key={index} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default CourseList