"use client"
import AppHeader from '@/app/workspace/_components/AppHeader'
import React, { useEffect, useState } from 'react'
import ChapterListSidebar from '../_component/ChapterListSidebar'
import ChapterContent from '../_component/ChapterContent'
import CourseTutorDrawer from '../_component/CourseTutorDrawer'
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
    return (
        <div className="min-h-screen bg-[#05050a] flex flex-col">
            <AppHeader hideSidebar={true} />
            <div className='flex flex-col md:flex-row flex-1'>
                <ChapterListSidebar courseInfo={courseInfo} />
                <div className="flex-1 min-w-0">
                    <ChapterContent courseInfo={courseInfo} refreshData={() => GetEnrolledCourseById()} />
                </div>
            </div>
            <CourseTutorDrawer courseInfo={courseInfo} />
        </div>
    )
}

export default Course