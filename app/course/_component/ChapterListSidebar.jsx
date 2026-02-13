import React, { useContext } from 'react'
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import { Lock, Sparkles, Waypoints } from 'lucide-react';

function ChapterListSidebar({ courseInfo }) {
    const course = courseInfo?.courses;
    const courseContent = course?.courseContent;
    const { selectedChapterIndex, setSelectedChapterIndex } = useContext(SelectedChapterIndexContext);

    return (
        <div className='h-full w-80 bg-white rounded-t-lg border-r border-pink-100 flex flex-col overflow-hidden animate-in slide-in-from-left-0 duration-700 ease-out'>
            {/* Glossy Header Area */}
            <div className='p-5 bg-white shadow border-b rounded-b-lg border-pink-100 shadow-[0_4px_20px_rgba(236,72,153,0.05)] z-10 hover:shadow-pink-100/50 transition-shadow duration-500'>
                <div className='flex items-center gap-2 mb-2'>
                    <div className='p-1.5 rounded-lg bg-pink-100 text-pink-500 group-hover:scale-110 transition-transform duration-500'>
                        <Waypoints size={16} />
                    </div>
                    <h2 className='font-black text-xl text-slate-800 tracking-tight'>
                        Course Path
                    </h2>
                </div>
                <p className='text-md font-bold ml-8 text-gray-600 pl-1 uppercase tracking-widest'>
                    Chapters ({courseContent?.length})
                </p>
            </div>

            {/* Scrollable Card Area */}
            <div className='flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 bg-gradient-to-b from-slate-50 to-pink-50/30'>
                <Accordion type="single" collapsible defaultValue={`item-${selectedChapterIndex}`} value={`item-${selectedChapterIndex}`}>
                    {courseContent?.map((chapter, index) => (
                        <AccordionItem
                            value={`item-${index}`}
                            key={index}
                            onClick={() => setSelectedChapterIndex(index)}
                            className={`
                                group mb-3 rounded-2xl border border-none transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
                                ${selectedChapterIndex === index
                                    ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 shadow-[0_10px_20px_rgba(236,72,153,0.3)] scale-[1.02]'
                                    : 'bg-white hover:bg-pink-50/50 border-pink-100/50 hover:border-pink-200 hover:shadow-md hover:-translate-y-1'}
                            `}
                        >
                            <AccordionTrigger className='px-4 py-4 hover:no-underline transition-all duration-300 ease-in-out'>
                                <div className='flex items-center gap-3 w-full text-left'>
                                    {/* Stylized Badge */}
                                    <div className={`
                                        flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm transition-all duration-500
                                        ${selectedChapterIndex === index
                                            ? 'bg-white/20 text-white backdrop-blur-sm ring-1 ring-white/30 rotate-0'
                                            : 'bg-pink-100/50 text-pink-600 group-hover:bg-pink-100 group-hover:rotate-3'}
                                    `}>
                                        {String(index + 1).padEnd(2, ' ')}
                                    </div>

                                    <div className='flex-1'>
                                        <span className={`font-bold text-sm leading-tight block transition-colors duration-500 ${selectedChapterIndex === index ? 'text-white' : 'text-slate-700 group-hover:text-pink-700'}`}>
                                            {chapter?.courseData?.chapterName}
                                        </span>
                                    </div>
                                </div>
                            </AccordionTrigger>

                            <AccordionContent className={`transition-all duration-500 ease-in-out ${selectedChapterIndex === index ? 'text-pink-50 border-t border-white/10' : 'text-slate-600 border-t border-pink-50'}`}>
                                <div className='p-3 pl-4 space-y-1'>
                                    {chapter?.courseData?.topics.map((topic, topicIndex) => (
                                        <div key={topicIndex} className={`
                                            flex items-center gap-3 p-2 rounded-lg text-xs font-medium cursor-pointer transition-all duration-300
                                            ${selectedChapterIndex === index
                                                ? 'hover:bg-white/10 text-white/80 hover:text-white hover:translate-x-1'
                                                : 'hover:bg-pink-50 text-slate-500 hover:text-pink-600 hover:translate-x-1'}
                                        `}>
                                            <span className='line-clamp-1'>{topic?.topic}</span>
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>


        </div>
    )
}

export default ChapterListSidebar