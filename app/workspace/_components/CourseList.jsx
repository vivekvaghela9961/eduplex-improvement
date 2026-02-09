"use client"
import { Button } from '@/components/ui/button';
import Image from 'next/image'
import React, { useState } from 'react'
import AddNewCourseDialog from './AddNewCourseDialog';

function CourseList() {
    const [courseList, setCourseList] = useState([]);
    return (
        <div className='mt-10'>
            <h2 className='font-bold text-3xl '>Course List</h2>

            {courseList?.length == 0? 
            <div className='flex p-7 items-center justify-center flex-col border rounded-xl mt-2 ml-2 bg-secondary '>
                <Image src={'/online-education.png'} alt='Edu' width={80} height={80} />
                <h2 className='my-2 text-xl font-bold'>Look like you haven't created any courses yet.</h2>
                
                <AddNewCourseDialog>
                    <Button className={'rounded-xl p-6 text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_25px_50px_rgba(168,85,247,0.45)]'}>+ Create Your First Course</Button>
                </AddNewCourseDialog>
            </div>:
            <div>
                List of Courses
            </div>}
        </div>
    )
}

export default CourseList