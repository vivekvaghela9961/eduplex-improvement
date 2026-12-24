import React, { useContext } from 'react'
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import { CheckCircle2, PlayCircle } from 'lucide-react';
import { Plus_Jakarta_Sans } from 'next/font/google';

const displayFont = Plus_Jakarta_Sans({
    subsets: ['latin'],
    weight: ['600', '700', '800'],
});

function ChapterListSidebar({ courseInfo }) {
    const course = courseInfo?.courses;
    const enrollCourse = courseInfo?.enrollCourse;
    const courseContent = course?.courseContent;
    const { selectedChapterIndex, setSelectedChapterIndex } = useContext(SelectedChapterIndexContext);
    let completedChapter = enrollCourse?.completedChapters ?? [];

    return (
        <div className='w-full md:w-80 lg:w-96 bg-[#0a0a0f]/95 border-r border-white/10 md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:overflow-y-auto p-5 flex-shrink-0 text-white backdrop-blur-xl'>
            <div className='mt-2 mb-5 pb-5 border-b border-white/10'>
                <div className='border-l-2 border-purple-500 pl-3.5'>
                    <p className='text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-400/90 mb-1'>
                        Course
                    </p>
                    <h1 className={`${displayFont.className} text-2xl lg:text-[26px] font-extrabold leading-snug tracking-[-0.02em] text-white`}>
                        {course?.courseJson?.course?.name || course?.name}
                    </h1>
                </div>
                <h2 className='mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/50'>
                    <span>Chapters</span>
                    <span className='rounded-full bg-purple-500/15 border border-purple-500/25 px-2 py-0.5 text-[11px] font-semibold text-purple-300'>
                        {courseContent?.length ?? 0}
                    </span>
                </h2>
            </div>
            <Accordion type="single" collapsible defaultValue="item-1" className='space-y-3 mt-6'>
                {courseContent?.map((chapter, index) => {
                    const isCompleted = completedChapter.includes(index);
                    const isActive = selectedChapterIndex === index;

                    return (
                        <AccordionItem value={chapter?.courseData?.chapterName} key={index}
                            className={`border border-white/5 rounded-xl overflow-hidden transition-all duration-300 ${isActive ? 'bg-white/5 border-purple-500/30 shadow-lg shadow-purple-500/10' : 'hover:bg-white/5'}`}
                            onClick={() => setSelectedChapterIndex(index)}
                        >
                            <AccordionTrigger className={`font-semibold text-md px-4 py-3 hover:no-underline transition-colors
                                ${isCompleted ? 'text-emerald-400' : 'text-white/90'} `}>
                                <div className="flex items-center gap-3 text-left">
                                    {isCompleted ? <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" /> : <PlayCircle className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-purple-400' : 'text-white/30'}`} />}
                                    <span>{index + 1}. {chapter?.courseData?.chapterName}</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="bg-black/20 border-t border-white/5">
                                <div className='p-3 space-y-2'>
                                    {chapter?.courseData?.topics?.map((topic, index_) => (
                                        <div key={index_}
                                            className={`px-4 py-2.5 rounded-lg text-sm transition-all duration-200 border
                                            ${isCompleted
                                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200/80'
                                                    : 'bg-white/5 border-white/5 text-white/60 hover:bg-white/10 hover:text-white/90'}`}>
                                            <span className="font-medium mr-2 text-white/30">{index_ + 1}.</span> {topic?.topic}
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    )
                })}
            </Accordion>
        </div>
    )
}

export default ChapterListSidebar