import { Button } from '@/components/ui/button';
import axios from 'axios';
import { Book, Cog, LoaderCircle, Notebook, PlayCircle, Rocket } from 'lucide-react';
import Image from 'next/image'
import Link from 'next/link';
import React, { useState } from 'react'
import { toast } from 'sonner';

function CourseCard({ course }) {
    const courseJson = course?.courseJson?.course;
    const [loading, setLoading] = useState(false);
    const onEnrollCourse = async () => {
        try{
            setLoading(true);
            const result = await axios.post('/api/enroll-course', { 
                courseId: course?.cid 
            });
            console.log(result.data);
            if(result.data.resp){
                toast.warning('Already Enrolled!');
                setLoading(false);
                return;
            }
            toast.success('Enrolled!')
            setLoading(false);
        }
        catch(e){
            toast.error('Server Side Error')
            setLoading(false);
        }
    }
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
                    {course?.courseContent?.length ? <Button size='sm' className='bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white ring-1 ring-white/10 transition-all duration-300 hover:ring-purple-400/60 hover:shadow-xl'
                        onClick={onEnrollCourse}
                        disabled={loading}
                    >
                    {loading?<LoaderCircle className='animate-spin'/>: <Rocket />} Enroll Course </Button>:
                    <Link href={'/workspace/edit-course/' + course?.cid}><Button size='sm' variant='outline' className=' ring-1 ring-white/10 transition-all duration-300 hover:ring-purple-400/60 hover:shadow-xl'> <Cog/> Generate Course</Button></Link>}
                </div>
            </div>
        </div>
    )
}


export default CourseCard