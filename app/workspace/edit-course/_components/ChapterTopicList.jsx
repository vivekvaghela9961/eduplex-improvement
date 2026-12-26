"use client"
import { Button } from '@/components/ui/button';
import axios from 'axios';
import { BookOpen, CheckCircle2, ChevronRight, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

function hasChapterContent(courseContent, chapterIndex) {
    if (!Array.isArray(courseContent)) return false;
    const entry = courseContent[chapterIndex];
    return Boolean(
        entry &&
        typeof entry === 'object' &&
        Array.isArray(entry?.courseData?.topics) &&
        entry.courseData.topics.length > 0
    );
}

function ChapterTopicList({ course, viewCourse = false, onChapterRegenerated }) {
    const courseLayout = course?.courseJson?.course;
    const [regeneratingIndex, setRegeneratingIndex] = useState(null);

    const handleRegenerateChapter = async (chapterIndex, chapterName) => {
        if (!course?.cid || regeneratingIndex !== null) return;

        setRegeneratingIndex(chapterIndex);
        try {
            const response = await axios.post(
                `/api/courses/${course.cid}/regenerate-chapter`,
                { chapterIndex }
            );
            if (typeof onChapterRegenerated === 'function') {
                onChapterRegenerated(chapterIndex, response.data);
            }
            toast.success(
                `Chapter ${chapterIndex + 1} (${chapterName || 'Chapter'}) regenerated!`
            );
        } catch (err) {
            const apiError =
                err?.response?.data?.error ||
                'Failed to regenerate chapter. Please try again.';
            toast.error(`Chapter ${chapterIndex + 1}: ${apiError}`);
        } finally {
            setRegeneratingIndex(null);
        }
    };

    return (
        <div className='mt-10'>
            <h2 className='text-2xl font-black text-white mb-8 flex items-center gap-3'>
                <BookOpen className='h-6 w-6 text-purple-400' />
                Chapters & Topics
            </h2>

            <div className='space-y-5'>
                {courseLayout?.chapters?.map((chapter, chapterIndex) => {
                    const isGenerated = hasChapterContent(course?.courseContent, chapterIndex);
                    const isRegenerating = regeneratingIndex === chapterIndex;

                    return (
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
                                    <div className='flex flex-wrap items-center gap-2'>
                                        <h3 className='font-bold text-lg text-white leading-snug'>
                                            {chapter?.chapterName}
                                        </h3>
                                        {isGenerated && (
                                            <span className='inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300'>
                                                <CheckCircle2 className='h-3 w-3' />
                                                Generated
                                            </span>
                                        )}
                                    </div>
                                    <div className='flex items-center gap-4 mt-1.5 text-xs text-white/40'>
                                        {chapter?.duration && (
                                            <span>⏱ {chapter.duration}</span>
                                        )}
                                        <span>📚 {chapter?.topics?.length} topics</span>
                                    </div>
                                </div>

                                {!viewCourse && (
                                    <Button
                                        type='button'
                                        size='icon'
                                        variant='outline'
                                        onClick={() =>
                                            handleRegenerateChapter(
                                                chapterIndex,
                                                chapter?.chapterName
                                            )
                                        }
                                        disabled={regeneratingIndex !== null}
                                        title={isGenerated ? 'Regenerate chapter' : 'Generate chapter'}
                                        aria-label={`Regenerate Chapter ${chapterIndex + 1}`}
                                        className='h-9 w-9 flex-shrink-0 rounded-xl border-white/15 bg-white/5 text-white/75 hover:bg-purple-500/20 hover:border-purple-400/40 hover:text-white transition-all duration-200'
                                    >
                                        <RefreshCw
                                            className={`h-4 w-4 ${isRegenerating ? 'animate-spin text-purple-300' : ''}`}
                                        />
                                    </Button>
                                )}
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
                    );
                })}
            </div>
        </div>
    );
}

export default ChapterTopicList;
