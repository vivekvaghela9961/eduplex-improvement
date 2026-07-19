"use client"
import React from 'react'
import { Sparkles, BookOpen, TrendingUp } from 'lucide-react'
import AddNewCourseDialog from './AddNewCourseDialog'
import { Button } from '@/components/ui/button'
import { useUser } from '@clerk/nextjs'

function WelcomeBanner() {
    const { user } = useUser();
    const firstName = user?.firstName || 'there';

    return (
        <div className='relative overflow-hidden rounded-2xl gradient-primary p-6 md:p-8
            shadow-xl shadow-pink-500/20 mb-8'>

            {/* Background decorative blobs */}
            <div className='pointer-events-none absolute -right-12 -top-12 h-56 w-56
                rounded-full bg-white/10 blur-2xl' />
            <div className='pointer-events-none absolute -bottom-8 right-24 h-40 w-40
                rounded-full bg-indigo-400/20 blur-xl' />
            <div className='pointer-events-none absolute left-1/2 top-0 h-32 w-32
                rounded-full bg-purple-300/10 blur-xl' />

            <div className='relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
                <div>
                    <div className='mb-2 flex items-center gap-2'>
                        <Sparkles className='h-5 w-5 text-yellow-200' />
                        <span className='text-xs font-semibold uppercase tracking-widest text-white/70'>
                            AI-Powered Learning
                        </span>
                    </div>
                    <h1 className='welcome text-2xl text-white md:text-3xl'>
                        Welcome back, {firstName}! 👋
                    </h1>
                    <p className='mt-1.5 max-w-md text-sm text-white/75'>
                        Create courses, explore knowledge, and grow without limits.
                    </p>

                    <div className='mt-4 flex flex-wrap gap-4'>
                        <div className='flex items-center gap-1.5 text-white/80'>
                            <BookOpen className='h-4 w-4' />
                            <span className='text-xs font-medium'>Learn at your pace</span>
                        </div>
                        <div className='flex items-center gap-1.5 text-white/80'>
                            <TrendingUp className='h-4 w-4' />
                            <span className='text-xs font-medium'>Track progress</span>
                        </div>
                    </div>
                </div>

                <AddNewCourseDialog>
                    <Button
                        className='shrink-0 rounded-xl bg-white/15 px-6 py-5 text-sm font-semibold
                            text-white backdrop-blur-sm border border-white/20
                            hover:bg-white/25 hover:scale-105 hover:shadow-lg
                            transition-all duration-300'
                    >
                        <Sparkles className='mr-2 h-4 w-4' />
                        Create New Course
                    </Button>
                </AddNewCourseDialog>
            </div>
        </div>
    )
}

export default WelcomeBanner