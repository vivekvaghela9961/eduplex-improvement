"use client"
import AppHeader from '@/app/workspace/_components/AppHeader'
import React, { useEffect, useState } from 'react'
import ChapterListSidebar from '../_component/ChapterListSidebar'
import ChapterContent from '../_component/ChapterContent'
import axios from 'axios'
import { useParams } from 'next/navigation'

function Course() {
    const { courseId } = useParams();
    const [courseInfo, setCourseInfo] = useState();
    useEffect(() => {
        GetEnrolledCourseById();
    }, [])

    const GetEnrolledCourseById = async () => {
        const result = await axios.get('/api/enroll-course?courseId=' + courseId);
        console.log(result.data);
        setCourseInfo(result.data);
    }

    if (!courseInfo) {
        return (
            <div className='flex items-center justify-center h-screen bg-slate-50'>
                <div className='animate-pulse flex flex-col items-center gap-4'>
                    <div className='h-12 w-12 rounded-full bg-pink-100 animate-spin border-4 border-pink-500 border-t-transparent'></div>
                    <span className='text-slate-400 font-bold tracking-widest text-xs uppercase'>Loading Course...</span>
                </div>
            </div>
        )
    }

    return (
        <div className='h-screen overflow-hidden bg-pink-50'>
            <AppHeader hideSidebar={true} />
            <div className='flex h-[calc(100vh-64px)] w-full'>
                <div className='flex-shrink-0'>
                    <ChapterListSidebar courseInfo={courseInfo} />
                </div>
                <div className='flex-1 overflow-y-auto custom-scrollbar scroll-smooth'>
                    <ChapterContent courseInfo={courseInfo} />
                </div>
            </div>
        </div>
    )
}

export default Course