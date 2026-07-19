import { BookOpen, CheckCircle2, ChevronRight } from 'lucide-react';
import React from 'react'

function ChapterTopicList({ course }) {
    const courseLayout = course?.courseJson?.course;

    return (
        <div className='mt-10'>
            <h2 className='text-2xl font-black text-white mb-8 flex items-center gap-3'>
                <BookOpen className='h-6 w-6 text-purple-400' />
                Chapters & Topics
            </h2>

            <div className='space-y-5'>
                {courseLayout?.chapters?.map((chapter, chapterIndex) => (
                    <div
                        key={chapterIndex}
                        className='group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-sm hover:border-purple-500/30 hover:bg-white/8 transition-all duration-300'
                    >
                        {/* Chapter Header */}
                        <div className='p-5 flex items-start gap-4 border-b border-white/10'>
                            <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 shadow-lg shadow-purple-500/30 flex-shrink-0'>
                                <span className='text-sm font-black text-white'>{chapterIndex + 1}</span>
                            </div>
                            <div className='flex-1 min-w-0'>
                                <h3 className='font-bold text-lg text-white leading-snug'>
                                    {chapter?.chapterName}
                                </h3>
                                <div className='flex items-center gap-4 mt-1.5 text-xs text-white/40'>
                                    {chapter?.duration && (
                                        <span>⏱ {chapter.duration}</span>
                                    )}
                                    <span>📚 {chapter?.topics?.length} topics</span>
                                </div>
                            </div>
                        </div>

                        {/* Topics List */}
                        <div className='p-4 space-y-2'>
                            {chapter?.topics?.map((topic, topicIndex) => (
                                <div
                                    key={topicIndex}
                                    className='flex items-center gap-3 rounded-xl px-4 py-3
                                        bg-white/4 border border-white/5
                                        hover:bg-white/8 hover:border-purple-500/20 transition-all duration-200'
                                >
                                    <ChevronRight className='h-4 w-4 text-purple-400/70 flex-shrink-0' />
                                    <span className='text-sm text-white/70 font-medium'>{topic}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default ChapterTopicList