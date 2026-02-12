import { Button } from '@/components/ui/button';
import axios from 'axios';
import { Book, Clock, Loader2Icon, Play, PlayCircle, Settings, TrendingUp } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'
import { toast } from 'sonner';

function CourseInfo({ course, viewCourse }) {
    const courseLayout = course?.courseJson?.course;
    const [loading, setLoading] = useState(false);
    const router = useRouter()
    const GenerateCourseContent = async () => {
        setLoading(true)
        try {
            const result = await axios.post('/api/generate-course-content', {
                courseJson: courseLayout,
                cousreTitle: course?.name,
                courseId: course?.cid
            });
            console.log(result.data);
            setLoading(false);
            router.replace('/workspace')
            toast.success('Course Generated Successfully')
        }
        catch (e) {
            console.log(e);
            setLoading(false);
            toast.error('Failed to generate course content. Please try again.')
        }

    }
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
                {!viewCourse ?
                    <Button className={'relative rounded-xl p-6 text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_20px_60px_rgba(168,85,247,0.55)]'}
                        onClick={GenerateCourseContent}
                        disabled={loading}> {loading ? <Loader2Icon className='animate-spin' /> : <Settings />}  Generate Content</Button>
                    : <Link href={'/course/' + course?.cid} className='w-full'>
                        <Button className={'w-full relative rounded-xl p-6 text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_20px_60px_rgba(168,85,247,0.55)]'}> <PlayCircle /> Continue Learning </Button>
                    </Link>
                }
            </div>
            <Image src={course?.bannerImageUrl} alt={'Banner Image'}
                width={400}
                height={400}
                className='w-full mt-5 md:mt-0 object-cover aspect-auto h-[240px] rounded-lg ' />
        </div>
    )
}

export default CourseInfo