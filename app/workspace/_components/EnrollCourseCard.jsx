import { Button } from '@/components/ui/button'
import { Cog, LoaderCircle, Notebook, PlayCircle, Rocket } from 'lucide-react'
import Image from 'next/image'
// import { Progress } from 'radix-ui';
import { Progress } from "@/components/ui/progress"

import React from 'react'
import Link from 'next/link'

function EnrollCourseCard({ course, enrollCourse }) {
    const courseJson = course?.courseJson?.course;

    const CalculatePerProgress = () => {
        const completed = enrollCourse?.completedChapters?.length ?? 0;
        const total = course?.courseContent?.length ?? 1;
        return Math.round((completed / total) * 100);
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
                <div className=''>
                    <h2 className='flex justify-between text-sm text-primary font-medium '>Progress <span>{CalculatePerProgress()}%</span></h2>
                    <Progress value={CalculatePerProgress()} className={'mt-1'} />

                    <Link href={`/workspace/view-course/` + course?.cid}>
                        <Button size='sm' className=' w-full mt-3 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white ring-1 ring-white/10 transition-all duration-300 hover:ring-purple-400/60 hover:shadow-xl'><PlayCircle /> Continue Learning </Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default EnrollCourseCard