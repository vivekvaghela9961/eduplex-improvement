import React from 'react'
import WelcomeBanner from './_components/WelcomeBanner'
import AnalyticsDashboard from './_components/AnalyticsDashboard'
import CourseList from './_components/CourseList'
import EnrollCourseList from './_components/EnrollCourseList'

function Workspace() {
    return (
        <div className='max-w-7xl mx-auto'>
            <WelcomeBanner />
            <AnalyticsDashboard />
            <EnrollCourseList />
            <CourseList />
        </div>
    )
}

export default Workspace