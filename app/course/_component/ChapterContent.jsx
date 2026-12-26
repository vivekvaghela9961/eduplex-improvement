import CertificateModal from '@/components/CertificateModal';
import { Button } from '@/components/ui/button';
import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import { getCertificateId, getCourseCompletion } from '@/lib/certificate';
import { useUser } from '@clerk/nextjs';
import axios from 'axios';
import { Award, CheckCircle, CircleX, Loader2, Video, BookOpen } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { useContext, useState } from 'react'
import YouTube from 'react-youtube';
import { toast } from 'sonner';
import ChapterQuiz from './ChapterQuiz';

function ChapterContent({ courseInfo, refreshData }) {
    const { courseId } = useParams();
    const course = courseInfo?.courses;
    const enrollCourse = courseInfo?.enrollCourse;
    const courseContent = course?.courseContent;
    const { selectedChapterIndex } = useContext(SelectedChapterIndexContext);
    const videoData = courseContent?.[selectedChapterIndex]?.youtubeVideo;
    const topics = courseContent?.[selectedChapterIndex]?.courseData?.topics;

    const { user } = useUser();
    const [loading,setLoading] = useState(false);
    const [certificateOpen, setCertificateOpen] = useState(false);
    const { isCompleted: isCourseDone } = getCourseCompletion(course, enrollCourse);
    const learnerName =
        user?.fullName ||
        [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
        user?.primaryEmailAddress?.emailAddress ||
        'Eduplex Learner';
    const certificateId = getCertificateId(
        course?.cid,
        user?.primaryEmailAddress?.emailAddress
    );
    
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

        try {
            await axios.put('/api/enroll-course', {
                courseId: courseId,
                completedChapter: completedChapter
            });
            refreshData();
            toast.success(isCompleted ? 'Chapter Marked Completed!' : 'Chapter Marked Incomplete!');
        } catch (error) {
            toast.error('Failed to update progress');
        } finally {
            setLoading(false);
        }
    }

    const isChapterCompleted = (chapterIndex) => {
        return enrollCourse?.completedChapters?.includes(chapterIndex);
    }

    return (
        <div className='p-6 md:p-10 w-full text-white pb-24' >
            {/* Completion Certificate Banner */}
            {isCourseDone && (
                <div className='mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-pink-500/15 p-4 md:p-5 backdrop-blur-sm'>
                    <div className='flex items-center gap-3'>
                        <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/30 flex-shrink-0'>
                            <Award className='h-5 w-5 text-amber-300' />
                        </div>
                        <div>
                            <p className='text-sm font-bold text-white'>
                                Congratulations! You completed this course.
                            </p>
                            <p className='text-xs text-white/65'>
                                Your shareable PDF certificate is ready.
                            </p>
                        </div>
                    </div>
                    <Button
                        type='button'
                        onClick={() => setCertificateOpen(true)}
                        className='rounded-xl bg-amber-500/25 border border-amber-400/40 text-amber-100 hover:bg-amber-500/35 hover:text-white font-semibold flex-shrink-0'
                    >
                        <Award className='h-4 w-4 mr-2' />
                        Download Certificate
                    </Button>
                </div>
            )}

            {/* Header Section */}
            <div className='flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 border-b border-white/10 pb-6'>
                <h2 className='font-black text-3xl md:text-4xl text-white tracking-tight leading-tight max-w-2xl'>
                    <span className="text-white/30 mr-3">{selectedChapterIndex + 1}.</span> 
                    {courseContent?.[selectedChapterIndex]?.courseData?.chapterName}
                </h2>
                
                {isChapterCompleted(selectedChapterIndex) ? (
                    <Button onClick={markChapterCompleted} variant="outline"
                    disabled={loading}
                    className='text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 hover:text-emerald-300 font-bold text-md rounded-xl px-6 py-6 transition-all duration-300 flex-shrink-0'>
                    {loading ? <Loader2 className='animate-spin h-5 w-5 mr-2'/> : <CircleX className="h-5 w-5 mr-2"/>} 
                    Mark Incomplete 
                    </Button>
                ) : (
                    <Button onClick={markChapterCompleted}
                    disabled={loading}
                    className='font-bold text-md rounded-xl px-6 py-6 text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.5)] flex-shrink-0' >
                    {loading ? <Loader2 className='animate-spin h-5 w-5 mr-2'/> : <CheckCircle className="h-5 w-5 mr-2"/>} 
                    Mark as Completed 
                    </Button>
                )}
            </div>

            {/* Videos Section */}
            <div className="mb-14">
                <div className="flex items-center gap-2 mb-6">
                    <Video className="h-6 w-6 text-purple-400" />
                    <h2 className='font-bold text-2xl text-white'>Related Videos</h2>
                </div>
                
                <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                    {videoData?.map((video, index) => (
                        <div key={index} className="rounded-2xl overflow-hidden bg-black/40 border border-white/10 shadow-2xl shadow-black/50 group relative">
                            <div className="absolute inset-0 bg-gradient-to-t from-purple-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                            <div className="aspect-video w-full">
                                <YouTube
                                    videoId={video?.videoId}
                                    opts={{
                                        width: '100%',
                                        height: '100%',
                                        playerVars: {
                                            autoplay: 0,
                                        },
                                    }}
                                    className="w-full h-full"
                                    iframeClassName="w-full h-full"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Course Content Section */}
            <div>
                <div className="flex items-center gap-2 mb-8">
                    <BookOpen className="h-6 w-6 text-pink-400" />
                    <h2 className='font-bold text-2xl text-white'>Course Content</h2>
                </div>
                
                <div className='space-y-8'>
                    {topics?.map((topic, index) => (
                        <div key={index} className='p-8 md:p-10 bg-white/5 border border-white/10 rounded-3xl shadow-xl backdrop-blur-sm relative overflow-hidden'>
                            {/* Decorative Background Glow */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-500/20 rounded-full blur-[80px] pointer-events-none" />
                            
                            <h3 className='font-black text-2xl md:text-3xl bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent mb-8'>
                                {index + 1}. {topic?.topic}
                            </h3>
                            
                            {/* HTML Content Rendering with Custom Typography styling */}
                            <div 
                                className='prose prose-invert prose-lg max-w-none 
                                    prose-headings:text-white prose-headings:font-bold 
                                    prose-p:text-white/70 prose-p:leading-relaxed 
                                    prose-a:text-purple-400 hover:prose-a:text-purple-300
                                    prose-strong:text-white/90 prose-strong:font-bold
                                    prose-ul:text-white/70 prose-li:marker:text-purple-500'
                                dangerouslySetInnerHTML={{ __html: topic?.content }}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* Chapter Quiz Section */}
            <ChapterQuiz
                courseId={courseId}
                chapterIndex={selectedChapterIndex}
                chapter={courseContent?.[selectedChapterIndex]}
            />

            {isCourseDone && (
                <CertificateModal
                    open={certificateOpen}
                    onOpenChange={setCertificateOpen}
                    learnerName={learnerName}
                    courseTitle={course?.courseJson?.course?.name || course?.name}
                    courseCategory={course?.courseJson?.course?.category || course?.category}
                    courseLevel={course?.courseJson?.course?.level || course?.level}
                    completionDate={enrollCourse?.updatedAt}
                    certificateId={certificateId}
                    course={course}
                    enrollCourse={enrollCourse}
                />
            )}
        </div>
    )
}

export default ChapterContent