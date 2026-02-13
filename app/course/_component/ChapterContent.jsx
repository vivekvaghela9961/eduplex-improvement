import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import React, { useContext } from 'react'
import YouTube from 'react-youtube';
import { BookOpen, PlayCircle, Sparkles, Video } from 'lucide-react';

function ChapterContent({ courseInfo }) {
    const course = courseInfo?.courses;
    const courseContent = course?.courseContent;
    const { selectedChapterIndex } = useContext(SelectedChapterIndexContext);
    const videoData = courseContent?.[selectedChapterIndex]?.youtubeVideo;
    const topics = courseContent?.[selectedChapterIndex]?.courseData?.topics;

    return (
        <div className='relative min-h-screen bg-transparent flex-1 overflow-hidden font-sans selection:bg-pink-500/30'>
            {/* Clean Background - No Gradients */}
            <div className='absolute inset-0 pointer-events-none'>
            </div>

            <div className='relative z-10 p-6 md:p-10 max-w-7xl mx-auto'>
                {/* Header with Premium Typography */}
                <header className='mb-8 animate-in fade-in slide-in-from-top-6 duration-700'>

                    <h1 className='text-4xl md:text-5xl font-black text-slate-800 tracking-tight mb-3'>
                        <span className='text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 mr-3'>
                            {String(selectedChapterIndex + 1).padStart(2, '0')}.
                        </span>
                        {courseContent?.[selectedChapterIndex]?.courseData?.chapterName}
                    </h1>
                    <p className='text-slate-500 font-medium max-w-2xl text-lg'>
                        Master this chapter through curated videos and in-depth notes.
                    </p>
                </header>

                {/* Video Section - Clean & Modern */}
                {videoData && videoData.length > 0 && (
                    <section className='mb-10 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200'>
                        <div className='flex items-center gap-3 mb-8'>
                            <div className='p-3 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/20'>
                                <Video size={24} />
                            </div>
                            <h2 className='text-2xl font-bold text-slate-800'>Related Videos </h2>
                        </div>

                        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
                            {videoData?.map((video, index) => (
                                <div key={index} className='group rounded-3xl overflow-hidden bg-white shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-pink-500/10 transition-all duration-300 border border-slate-100'>
                                    <div className='relative'>
                                        <YouTube
                                            videoId={video?.videoId}
                                            opts={{
                                                height: '340',
                                                width: '100%',
                                                playerVars: {
                                                    modestbranding: 1,
                                                    rel: 0,
                                                    showinfo: 0
                                                }
                                            }}
                                            className='aspect-video w-full'
                                        />
                                    </div>
                                    <div className='p-6'>
                                        <h3 className='font-bold text-lg text-slate-800 line-clamp-1 mb-2 group-hover:text-pink-600 transition-colors'>
                                            {video?.title || 'Course Video'}
                                        </h3>
                                        <button className='text-sm font-semibold text-pink-500 flex items-center gap-2 group-hover:gap-3 transition-all'>
                                            Watch Now <PlayCircle size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Content Cards - The "Pink Premium" Star */}
                <section className='animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300'>
                    <div className='flex items-center gap-3 mb-8'>
                        <div className='p-4 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/20'>
                            <BookOpen size={24} />
                        </div>
                        <h2 className='text-2xl font-bold text-slate-800'>Topic Notes</h2>
                    </div>

                    <div className='grid gap-6'>
                        {topics?.map((topic, index) => (
                            <div
                                key={index}
                                className='group relative p-8 rounded-[2rem] text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_25px_50px_rgba(168,85,247,0.45)] border border-white/10'
                            >
                                {/* Subtle Texture */}
                                <div className='absolute inset-0 bg-[url("https://grainy-gradients.vercel.app/noise.svg")] opacity-20 mix-blend-overlay rounded-[2rem]'></div>

                                <div className='relative z-10'>
                                    <h3 className='text-2xl font-bold mb-4 flex items-center gap-3'>
                                        <span className='opacity-70 text-lg font-mono'>0{index + 1}.</span>
                                        {topic?.topic}
                                    </h3>

                                    <div
                                        className='prose prose-invert prose-lg max-w-none text-white/90 leading-relaxed
                                                   prose-strong:text-white prose-strong:font-bold
                                                   prose-a:text-pink-200 prose-a:underline hover:prose-a:text-white
                                                   prose-code:text-pink-100 prose-code:bg-white/10 prose-code:px-1.5 prose-code:rounded'
                                        dangerouslySetInnerHTML={{ __html: topic?.content }}
                                    ></div>
                                </div>

                                {/* Decorative Circle */}
                                <div className='absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none'></div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    )
}

export default ChapterContent;