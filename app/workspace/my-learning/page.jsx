import React from 'react'
import EnrollCourseList from '../_components/EnrollCourseList'
import { GraduationCap } from 'lucide-react'

function MyLearning() {
  return (
    <div className='max-w-7xl mx-auto'>
      <div className='mb-6 flex items-center gap-3'>
        <div className='flex h-10 w-10 items-center justify-center rounded-xl
          gradient-primary shadow-md shadow-pink-500/20'>
          <GraduationCap className='h-5 w-5 text-white' />
        </div>
        <div>
          <h1 className='text-2xl font-bold text-foreground'>My Learning</h1>
          <p className='text-sm text-muted-foreground'>Track your enrolled courses and progress</p>
        </div>
      </div>
      <EnrollCourseList />
    </div>
  )
}

export default MyLearning