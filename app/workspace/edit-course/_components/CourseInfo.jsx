import { Button } from '@/components/ui/button';
import { Book, Clock, TrendingUp } from 'lucide-react';
import Image from 'next/image';
import React from 'react'

function CourseInfo({ course }) {
    const courseLayout = course?.courseJson?.course;
    return (
        <div className=' md:flex gap-5 justify-between p-5 rounded-2xl bg-purple-50 shadow'>
            <div className='flex flex-col gap-3'>
                <h2 className='font-bold text-3xl '>{courseLayout?.name}</h2>
                <p className='line-clamp-2 text-gray-600'>{courseLayout?.description}</p>
                <div className='grid grid-cols-1 md:grid-cols-3 gap-5'>
                    <div className='flex gap-5 items-center p-3 bg-blue-50 rounded-lg shadow'>
                        <Clock className='text-blue-500' />
                        <section>
                            <h2 className='font-bold'>Duration</h2>
                            <h2>2 Hours</h2>
                        </section>
                    </div>
                
                    <div className='flex gap-5 items-center p-3 bg-green-50 rounded-lg  shadow'>
                        <Book className='text-green-500' />
                        <section>
                            <h2 className='font-bold'>Chapters</h2>
                            <h2>{courseLayout?.chapters?.length || 0} Chapters</h2>
                        </section>
                    </div>
                
                    <div className='flex gap-5 items-center p-3 bg-red-50 rounded-lg  shadow'>
                        <TrendingUp className='text-red-500' />
                        <section>
                            <h2 className='font-bold'>Difficulty Level</h2>
                            <h2>{courseLayout?.level}</h2>
                        </section>
                    </div>
                </div>
                 <Button className={'relative rounded-xl p-6 text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_20px_60px_rgba(168,85,247,0.55)]'}>Generate Content</Button>
            </div>
            <Image src={course?.bannerImageUrl} alt={'Banner Image'} 
            width={400} 
            height={400} 
            className='w-full mt-5 md:mt-0 object-cover aspect-auto h-[240px] rounded-lg ' />
        </div>
  )
}

export default CourseInfo