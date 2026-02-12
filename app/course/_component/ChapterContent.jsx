import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import React, { useContext } from 'react'
import YouTube from 'react-youtube';

function ChapterContent({ courseInfo }) {
    const course = courseInfo?.courses;
    const enrollCourse = courseInfo?.enrollCourse;
    const courseContent = course?.courseContent;
    const {selectedChapterIndex,setSelectedChapterIndex} = useContext(SelectedChapterIndexContext);
    const videoData = courseContent?.[selectedChapterIndex]?.youtubeVideo ;
    const topics = courseContent?.[selectedChapterIndex]?.courseData?.topics ;
    
    return (
        <div className='p-8' >
            <h2 className='font-bold text-2xl'>{selectedChapterIndex + 1}. {courseContent?.[selectedChapterIndex]?.courseData?.chapterName}</h2>

            <h2 className='my-2 font-bold text-lg'>Related Videos 🎬</h2>
            <div className='grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-2 gap-5'>
                {videoData?.map((video, index)=>(
                    <div key={index}>
                        <YouTube 
                            videoId={video?.videoId}
                            opts={{
                                height:'220',
                                width:'400'
                            }}
                        />
                    </div>
                ))}
            </div>
            <div className='mt-7'>
                {topics?.map((topics, index)=>(
                    <div key={index} className='mt-10 p-5 bg-secondary rounded-xl'>
                        <h2 className='font-bold text-2xl text-primary'>{index + 1}. {topics?.topic}</h2>
                        {/* <p>{topics?.content}</p> */}
                        <div dangerouslySetInnerHTML={{__html:topics?.content}}
                            style={{
                                lineHeight:'2.5 '
                            }}    
                        ></div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default ChapterContent