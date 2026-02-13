import { Button } from '@/components/ui/button';
import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import axios from 'axios';
import { CheckCircle, Circle, CircleX, Cross, Crosshair, Loader } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { useContext, useState } from 'react'
import YouTube from 'react-youtube';
import { toast } from 'sonner';

function ChapterContent({ courseInfo, refreshData }) {
    const { courseId } = useParams();
    const course = courseInfo?.courses;
    const enrollCourse = courseInfo?.enrollCourse;
    const courseContent = course?.courseContent;
    const { selectedChapterIndex, setSelectedChapterIndex } = useContext(SelectedChapterIndexContext);
    const videoData = courseContent?.[selectedChapterIndex]?.youtubeVideo;
    const topics = courseContent?.[selectedChapterIndex]?.courseData?.topics;

    const [loading,setLoading] = useState(false);
    const markChapterCompleted = async () => {
        setLoading(true);
        let completedChapter = enrollCourse?.completedChapters ?? [];
        let isCompleted = false;

        if (completedChapter.includes(selectedChapterIndex)) {
            // Remove if already completed
            completedChapter = completedChapter.filter(id => id !== selectedChapterIndex);
            isCompleted = false;
        } else {
            // Add if not completed
            completedChapter = [...completedChapter, selectedChapterIndex];
            isCompleted = true;
        }

        const result = await axios.put('/api/enroll-course', {
            courseId: courseId,
            completedChapter: completedChapter
        })

        console.log(result)
        refreshData()
        toast.success(isCompleted ? 'Chapter Marked Completed!' : 'Chapter Marked Incomplete!')
        setLoading(false);
    }

    const isChapterCompleted = (chapterIndex) => {
        return enrollCourse?.completedChapters?.includes(chapterIndex);
    }

    return (
        <div className='p-8' >
            <div className='flex justify-between items-center'>
                <h2 className='font-bold text-2xl'>{selectedChapterIndex + 1}. {courseContent?.[selectedChapterIndex]?.courseData?.chapterName}</h2>
                {isChapterCompleted(selectedChapterIndex) ?
                    <Button onClick={() => markChapterCompleted()} variant="outline"
                    disabled={loading}
                    className='text-white border-green-200 bg-green-500 font-bold text-md rounded-xl'>
                    {loading?<Loader className='animate-spin'/>:<CircleX />} Mark Incomplete </Button>
                    :
                    <Button onClick={() => markChapterCompleted()}
                    disabled={loading}
                    className={'font-bold text-md rounded-xl text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_20px_60px_rgba(168,85,247,0.55)]'} >
                    {loading?<Loader className='animate-spin'/>:<CheckCircle />} Mark as Completed </Button>
                }

            </div>
            <h2 className='my-2 font-bold text-lg'>Related Videos 🎬</h2>
            <div className='grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-2 gap-5'>
                {videoData?.map((video, index) => (
                    <div key={index}>
                        <YouTube
                            videoId={video?.videoId}
                            opts={{
                                height: '220',
                                width: '400'
                            }}
                        />
                    </div>
                ))}
            </div>
            <div className='mt-7'>
                {topics?.map((topics, index) => (
                    <div key={index} className='mt-10 p-5 bg-secondary rounded-xl'>
                        <h2 className='font-bold text-2xl text-primary'>{index + 1}. {topics?.topic}</h2>
                        {/* <p>{topics?.content}</p> */}
                        <div dangerouslySetInnerHTML={{ __html: topics?.content }}
                            style={{
                                lineHeight: '2.5 '
                            }}
                        ></div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default ChapterContent