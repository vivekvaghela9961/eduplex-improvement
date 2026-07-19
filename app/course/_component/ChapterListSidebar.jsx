import React, { useContext } from 'react'
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import { CheckCircle2, PlayCircle } from 'lucide-react';

function ChapterListSidebar({ courseInfo }) {
    const course = courseInfo?.courses;
    const enrollCourse = courseInfo?.enrollCourse;
    const courseContent = course?.courseContent;
    const { selectedChapterIndex, setSelectedChapterIndex } = useContext(SelectedChapterIndexContext);
    let completedChapter = enrollCourse?.completedChapters ?? [];

    return (
        <div className='w-full md:w-80 lg:w-96 bg-[#0a0a0f]/95 border-r border-white/10 h-full min-h-screen p-5 flex-shrink-0 text-white backdrop-blur-xl'>
            <h2 className='my-4 font-black text-2xl bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent'>
                Chapters ({courseContent?.length})
            </h2>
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