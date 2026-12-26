"use client"
import { Button } from '@/components/ui/button';
import axios from 'axios';
import {
    AlertCircle,
    Book,
    CheckCircle2,
    Clock,
    Loader2Icon,
    PlayCircle,
    RefreshCw,
    RotateCcw,
    Settings,
    TrendingUp,
} from 'lucide-react';
import CourseImage from '@/components/CourseImage';
import ShareCourseButton from '@/components/ShareCourseButton';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

const CHAPTER_PACING_MS = 2500;

function isChapterReady(entry) {
    return Boolean(
        entry &&
        typeof entry === 'object' &&
        Array.isArray(entry?.courseData?.topics) &&
        entry.courseData.topics.length > 0
    );
}

function getCompletedSet(courseContent, totalChapters) {
    const completed = new Set();
    if (!Array.isArray(courseContent)) return completed;
    const limit = Math.min(courseContent.length, totalChapters);
    for (let i = 0; i < limit; i += 1) {
        if (isChapterReady(courseContent[i])) {
            completed.add(i);
        }
    }
    return completed;
}

function CourseInfo({ course, viewCourse, refreshData, onBannerUpdated }) {
    const courseLayout = course?.courseJson?.course;
    const chapters = useMemo(() => courseLayout?.chapters || [], [courseLayout]);
    const totalChapters = chapters.length;

    const router = useRouter();
    const cancelledRef = useRef(false);

    const [loading, setLoading] = useState(false);
    const [bannerLoading, setBannerLoading] = useState(false);
    const [bannerUrl, setBannerUrl] = useState(course?.bannerImageUrl || '');
    const [completedIndices, setCompletedIndices] = useState(() =>
        getCompletedSet(course?.courseContent, totalChapters)
    );
    const [currentChapterIndex, setCurrentChapterIndex] = useState(null);
    const [failedIndex, setFailedIndex] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [generationStatus, setGenerationStatus] = useState(
        course?.generationStatus || 'idle'
    );

    useEffect(() => {
        cancelledRef.current = false;
        return () => {
            cancelledRef.current = true;
        };
    }, []);

    // Sync local progress & banner when course data loads or refreshes
    useEffect(() => {
        if (course) {
            setBannerUrl(course?.bannerImageUrl || '');
        }
        if (!loading && course) {
            setCompletedIndices(getCompletedSet(course?.courseContent, totalChapters));
            setGenerationStatus(course?.generationStatus || 'idle');
        }
    }, [course, totalChapters, loading]);

    const handleRegenerateBanner = async () => {
        if (!course?.cid || bannerLoading) return;
        setBannerLoading(true);
        try {
            const response = await axios.post(`/api/courses/${course.cid}/regenerate-banner`);
            const newUrl = response.data?.bannerImageUrl;
            if (newUrl) {
                setBannerUrl(newUrl);
                if (typeof onBannerUpdated === 'function') {
                    onBannerUpdated(newUrl);
                }
            }
            toast.success('Banner regenerated successfully!');
        } catch (err) {
            const apiError =
                err?.response?.data?.error ||
                'Failed to regenerate banner. Please try again.';
            toast.error(apiError);
        } finally {
            setBannerLoading(false);
        }
    };

    const completedCount = completedIndices.size;
    const percent = totalChapters > 0 ? Math.round((completedCount / totalChapters) * 100) : 0;
    const isAllCompleted = totalChapters > 0 && completedCount >= totalChapters;
    const hasPartialProgress = completedCount > 0 && !isAllCompleted;
    const isFailed = generationStatus === 'failed' || failedIndex !== null;

    const GenerateCourseContent = async () => {
        if (!course?.cid || totalChapters === 0 || loading) return;

        setLoading(true);
        setFailedIndex(null);
        setErrorMessage('');
        setGenerationStatus('generating');

        const done = new Set(completedIndices);

        try {
            let generatedAny = false;

            for (let index = 0; index < totalChapters; index += 1) {
                if (cancelledRef.current) break;
                if (done.has(index)) continue;

                // Small client-side pacing delay between consecutive Gemini calls
                if (generatedAny) {
                    await new Promise((resolve) => setTimeout(resolve, CHAPTER_PACING_MS));
                    if (cancelledRef.current) break;
                }

                setCurrentChapterIndex(index);

                try {
                    const response = await axios.post('/api/generate-chapter', {
                        courseId: course.cid,
                        chapterIndex: index,
                    });

                    generatedAny = true;
                    done.add(index);
                    setCompletedIndices(new Set(done));

                    if (response.data?.generationStatus === 'completed') {
                        setGenerationStatus('completed');
                    }
                } catch (err) {
                    const apiError =
                        err?.response?.data?.error ||
                        err?.message ||
                        'Failed to generate chapter content.';
                    setFailedIndex(index);
                    setGenerationStatus('failed');
                    setErrorMessage(
                        `Chapter ${index + 1} (${chapters[index]?.chapterName || 'Untitled'}) failed: ${apiError}`
                    );
                    setCurrentChapterIndex(null);
                    setLoading(false);
                    toast.error(`Stopped at Chapter ${index + 1}. You can resume anytime.`);
                    return;
                }
            }

            if (cancelledRef.current) return;

            setCurrentChapterIndex(null);
            setGenerationStatus('completed');
            setLoading(false);
            toast.success('Course Generated Successfully!');
            if (typeof refreshData === 'function') {
                await refreshData();
            }
            router.replace('/workspace');
        } catch (err) {
            setGenerationStatus('failed');
            setErrorMessage(err?.message || 'Unexpected error during generation.');
            setCurrentChapterIndex(null);
            setLoading(false);
            toast.error('Failed to generate course content. Please try again.');
        }
    };

    const stats = [
        {
            icon: Clock,
            label: 'Duration',
            value: '2 Hours',
            color: 'text-blue-400',
            bg: 'bg-blue-500/10 border-blue-500/20',
        },
        {
            icon: Book,
            label: 'Chapters',
            value: `${totalChapters} Chapters`,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10 border-emerald-500/20',
        },
        {
            icon: TrendingUp,
            label: 'Difficulty',
            value: courseLayout?.level || 'N/A',
            color: 'text-purple-400',
            bg: 'bg-purple-500/10 border-purple-500/20',
        },
    ];

    const showProgressPanel =
        !viewCourse && totalChapters > 0 && (loading || hasPartialProgress || isFailed);

    const activeChapterLabel =
        currentChapterIndex !== null
            ? `Generating Chapter ${currentChapterIndex + 1} of ${totalChapters}…`
            : isFailed
                ? `Paused — ${completedCount} of ${totalChapters} chapters saved`
                : `${completedCount} of ${totalChapters} chapters generated`;

    return (
        <div className='relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl backdrop-blur-sm p-6 md:p-8 flex flex-col gap-6'>
            {/* Decorative glow */}
            <div className='pointer-events-none absolute -top-20 -left-20 h-60 w-60 rounded-full bg-purple-600/20 blur-[80px]' />
            <div className='pointer-events-none absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-pink-600/15 blur-[80px]' />

            <div className='relative flex flex-col md:flex-row gap-8 items-start'>
                {/* Left content */}
                <div className='flex-1 flex flex-col gap-5'>
                    <div>
                        <h2 className='font-black text-3xl md:text-4xl text-white leading-tight'>
                            {courseLayout?.name}
                        </h2>
                        <p className='mt-2 text-white/55 leading-relaxed line-clamp-3'>
                            {courseLayout?.description}
                        </p>
                    </div>

                    {/* Stats row */}
                    <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                        {stats.map(({ icon: Icon, label, value, color, bg }) => (
                            <div key={label} className={`flex items-center gap-3 p-3.5 rounded-2xl border ${bg} backdrop-blur-sm`}>
                                <Icon className={`h-5 w-5 ${color} flex-shrink-0`} />
                                <div>
                                    <p className='text-[11px] font-semibold uppercase tracking-wider text-white/40'>{label}</p>
                                    <p className={`text-sm font-bold ${color}`}>{value}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* CTA Button */}
                    <div className='flex flex-wrap items-center gap-3'>
                        {!viewCourse && !isAllCompleted ? (
                            <Button
                                className='relative rounded-xl px-7 py-6 text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.6)] disabled:opacity-60 disabled:scale-100'
                                onClick={GenerateCourseContent}
                                disabled={loading || totalChapters === 0}
                            >
                                {loading ? (
                                    <>
                                        <Loader2Icon className='animate-spin h-4 w-4 mr-2' />
                                        {currentChapterIndex !== null
                                            ? `Generating Chapter ${currentChapterIndex + 1} of ${totalChapters}…`
                                            : 'Preparing Generation…'}
                                    </>
                                ) : hasPartialProgress || isFailed ? (
                                    <>
                                        <RotateCcw className='h-4 w-4 mr-2' />
                                        Resume Generation ({completedCount}/{totalChapters} done)
                                    </>
                                ) : (
                                    <>
                                        <Settings className='h-4 w-4 mr-2' />
                                        Generate Content
                                    </>
                                )}
                            </Button>
                        ) : (
                            <Link href={'/course/' + course?.cid}>
                                <Button className='relative rounded-xl px-7 py-6 text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.6)]'>
                                    <PlayCircle className='h-4 w-4 mr-2' /> Continue Learning
                                </Button>
                            </Link>
                        )}

                        {Array.isArray(course?.courseContent) && course.courseContent.length > 0 && (
                            <ShareCourseButton
                                courseId={course?.cid}
                                className='rounded-xl px-5 py-6 text-sm font-semibold border-white/15 bg-white/5 text-white/85 hover:bg-white/10 hover:text-white'
                            />
                        )}
                    </div>
                </div>

                {/* Banner Image */}
                <div className='relative w-full md:w-72 lg:w-80 flex-shrink-0 space-y-2.5'>
                    <div className='relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-2xl'>
                        <CourseImage
                            src={bannerUrl}
                            alt={'Banner Image'}
                        />
                        <div className='absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none' />
                        {bannerLoading && (
                            <div className='absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-[2px]'>
                                <Loader2Icon className='h-6 w-6 animate-spin text-purple-300' />
                            </div>
                        )}
                    </div>
                    {!viewCourse && (
                        <Button
                            type='button'
                            size='sm'
                            variant='outline'
                            onClick={handleRegenerateBanner}
                            disabled={bannerLoading}
                            className='w-full rounded-xl border-white/15 bg-white/5 text-white/85 hover:bg-purple-500/20 hover:border-purple-400/40 hover:text-white transition-all duration-200'
                        >
                            {bannerLoading ? (
                                <><Loader2Icon className='h-3.5 w-3.5 mr-2 animate-spin' /> Regenerating Banner…</>
                            ) : (
                                <><RefreshCw className='h-3.5 w-3.5 mr-2' /> Regenerate Banner</>
                            )}
                        </Button>
                    )}
                </div>
            </div>

            {/* Live Progress Bar & Resume Panel */}
            {showProgressPanel && (
                <div className='relative rounded-2xl border border-white/10 bg-black/30 p-4 md:p-5 space-y-3'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2 min-w-0'>
                            {loading ? (
                                <Loader2Icon className='h-4 w-4 animate-spin text-purple-400 flex-shrink-0' />
                            ) : isFailed ? (
                                <AlertCircle className='h-4 w-4 text-rose-400 flex-shrink-0' />
                            ) : (
                                <CheckCircle2 className='h-4 w-4 text-emerald-400 flex-shrink-0' />
                            )}
                            <span className='text-sm font-semibold text-white truncate'>
                                {activeChapterLabel}
                            </span>
                        </div>
                        <span className='text-xs font-bold text-purple-300 tabular-nums flex-shrink-0'>
                            {percent}%
                        </span>
                    </div>

                    {currentChapterIndex !== null && chapters[currentChapterIndex]?.chapterName && (
                        <p className='text-xs text-white/50 truncate'>
                            Current: {chapters[currentChapterIndex].chapterName}
                        </p>
                    )}

                    {/* Progress bar track */}
                    <div className='h-2.5 w-full overflow-hidden rounded-full bg-white/10'>
                        <div
                            className={`h-full rounded-full transition-all duration-500 ease-out ${
                                isFailed && !loading
                                    ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                                    : 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500'
                            }`}
                            style={{ width: `${percent}%` }}
                        />
                    </div>

                    {/* Per-chapter status pills */}
                    <div className='flex flex-wrap gap-1.5 pt-1'>
                        {chapters.map((chapter, idx) => {
                            const done = completedIndices.has(idx);
                            const active = loading && currentChapterIndex === idx;
                            const failed = !loading && failedIndex === idx;
                            return (
                                <span
                                    key={idx}
                                    title={chapter?.chapterName || `Chapter ${idx + 1}`}
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                                        done
                                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                            : active
                                                ? 'border-purple-500/40 bg-purple-500/20 text-purple-200 animate-pulse'
                                                : failed
                                                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                                                    : 'border-white/10 bg-white/5 text-white/40'
                                    }`}
                                >
                                    {done && <CheckCircle2 className='h-3 w-3' />}
                                    {active && <Loader2Icon className='h-3 w-3 animate-spin' />}
                                    {failed && <AlertCircle className='h-3 w-3' />}
                                    Ch {idx + 1}
                                </span>
                            );
                        })}
                    </div>

                    {errorMessage && (
                        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5'>
                            <p className='text-xs text-rose-200'>{errorMessage}</p>
                            <Button
                                size='sm'
                                variant='outline'
                                onClick={GenerateCourseContent}
                                disabled={loading}
                                className='border-rose-400/40 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30 hover:text-white flex-shrink-0'
                            >
                                <RotateCcw className='h-3.5 w-3.5 mr-1.5' />
                                Resume
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default CourseInfo;
