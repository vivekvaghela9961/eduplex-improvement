"use client"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUser } from '@clerk/nextjs';
import axios from 'axios';
import { Compass, Search } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import CourseCard from '../_components/CourseCard';
import { Skeleton } from '@/components/ui/skeleton';

function ExploreCourses() {
    const [courseList, setCourseList] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const { user } = useUser();

    useEffect(() => {
        user && GetCourseList();
    }, [user])

    const GetCourseList = async () => {
        setLoading(true);
        const result = await axios.get('/api/courses?courseId=0')
        setCourseList(result.data);
        setLoading(false);
    }

    const filtered = courseList.filter(c =>
        c?.courseJson?.course?.name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            {/* Header */}
            <div className='mb-6'>
                <div className='flex items-center gap-2 mb-1'>
                    <Compass className='h-6 w-6 text-primary' />
                    <h1 className='text-2xl font-bold text-foreground'>Explore Courses</h1>
                </div>
                <p className='text-sm text-muted-foreground'>
                    Discover AI-generated courses across all topics
                </p>
            </div>

            {/* Search bar */}
            <div className='relative mb-6 max-w-md'>
                <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4
                    -translate-y-1/2 text-muted-foreground' />
                <Input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder='Search courses…'
                    className='pl-10 rounded-xl border-border/60 bg-secondary/40
                        placeholder:text-muted-foreground/50
                        focus:border-primary/40 focus:ring-primary/20 transition-all duration-200'
                />
            </div>

            {/* Stats row */}
            {!loading && (
                <p className='mb-4 text-xs text-muted-foreground'>
                    {filtered.length} course{filtered.length !== 1 ? 's' : ''} found
                    {search && ` for "${search}"`}
                </p>
            )}

            {/* Grid */}
            <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'>
                {loading
                    ? [0, 1, 2, 3, 4, 5].map((item) => (
                        <div key={item} className='rounded-2xl border border-border/60 overflow-hidden'>
                            <Skeleton className='h-44 w-full' />
                            <div className='p-4 space-y-3'>
                                <Skeleton className='h-4 w-3/4' />
                                <Skeleton className='h-3 w-full' />
                                <Skeleton className='h-3 w-2/3' />
                                <Skeleton className='h-8 w-24' />
                            </div>
                        </div>
                    ))
                    : filtered.map((course, index) => (
                        <CourseCard course={course} key={index} />
                    ))
                }
            </div>

            {!loading && filtered.length === 0 && (
                <div className='flex flex-col items-center justify-center py-20 text-center'>
                    <Compass className='h-12 w-12 text-muted-foreground/30 mb-4' />
                    <h3 className='font-bold text-foreground'>No courses found</h3>
                    <p className='text-sm text-muted-foreground mt-1'>
                        Try a different search term
                    </p>
                </div>
            )}
        </div>
    )
}

export default ExploreCourses