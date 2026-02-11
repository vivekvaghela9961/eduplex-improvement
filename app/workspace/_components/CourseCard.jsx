import { Button } from '@/components/ui/button';
import { Book, Cog, Notebook, PlayCircle, Rocket } from 'lucide-react';
import Image from 'next/image'
import Link from 'next/link';
import React from 'react'

function CourseCard({ course }) {
    const courseJson = course?.courseJson?.course;
    return (
        <div className='shadow rounded-xl'>
            <Image src={course?.bannerImageUrl} alt={course?.name} 
            width={400} 
            height={300} 
            className='w-full aspect-video rounded-t-xl object-cover'
            />
            <div className='p-3 flex flex-col gap-3'>
                <h2 className='font-bold text-lg'>{courseJson?.name}</h2>
                <p className='line-clamp-3 text-sm text-gray-500'>{courseJson?.description}</p>
                <div className='flex justify-between items-center'>
                    <h2 className='flex items-center text-sm gap-1 font-medium p-1 rounded-sm'><Notebook className='text-primary h-5 w-5 ' /> {courseJson?.noOfChapters} Chapters</h2>
                    {course?.courseContent?.length ? <Button size='sm' className='bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white ring-1 ring-white/10 transition-all duration-300 hover:ring-purple-400/60 hover:shadow-xl'> <Rocket /> Start Learning </Button>:
                    <Link href={'/workspace/edit-course/' + course?.cid}><Button size='sm' variant='outline' className=' ring-1 ring-white/10 transition-all duration-300 hover:ring-purple-400/60 hover:shadow-xl'><Cog/> Generate Course</Button></Link>}
                </div>
            </div>
        </div>
    )
}

export default CourseCard