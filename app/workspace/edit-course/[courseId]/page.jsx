"use client"
import axios from 'axios';
import { useParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import CourseInfo from '../_components/CourseInfo';
import ChapterTopicList from '../_components/ChapterTopicList';
import { Loader2 } from 'lucide-react';

function EditCourse({ viewCourse = false }) {
    const { courseId } = useParams();
    const [loading, setLoading] = useState(true);
    const [course, setCourse] = useState();

    useEffect(() => {
        GetCourseInfo();
    }, []);

    const GetCourseInfo = async () => {
        setLoading(true);
        const result = await axios.get('/api/courses?courseId=' + courseId);
        setLoading(false);
        setCourse(result.data);
    }

    const handleBannerUpdated = (bannerImageUrl) => {
        setCourse((prev) => (prev ? { ...prev, bannerImageUrl } : prev));
    }

    const handleChapterUpdated = (chapterIndex, payload) => {
        setCourse((prev) => {
            if (!prev) return prev;
            const totalChapters = prev?.courseJson?.course?.chapters?.length || 0;
            const nextContent = Array.isArray(prev.courseContent) ? [...prev.courseContent] : [];
            while (nextContent.length < totalChapters) nextContent.push(null);
            nextContent[chapterIndex] = payload?.chapter ?? payload?.chapterResult;
            return {
                ...prev,
                courseContent: nextContent,
                generationStatus: payload?.generationStatus || prev.generationStatus,
            };
        });
    }

    if (loading) {
        return (
            <div className='flex items-center justify-center h-[60vh] text-white/40'>
                <Loader2 className='h-8 w-8 animate-spin text-purple-400' />
            </div>
        );
    }

    return (
        <div className='p-6 md:p-10 max-w-5xl mx-auto pb-24 text-white'>
            <CourseInfo
                course={course}
                viewCourse={viewCourse}
                refreshData={GetCourseInfo}
                onBannerUpdated={handleBannerUpdated}
            />
            <ChapterTopicList
                course={course}
                viewCourse={viewCourse}
                onChapterRegenerated={handleChapterUpdated}
            />
        </div>
    )
}

export default EditCourse