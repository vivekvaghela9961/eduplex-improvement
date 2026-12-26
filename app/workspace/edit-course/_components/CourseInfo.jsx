import { Button } from '@/components/ui/button';
import axios from 'axios';
import { Book, Clock, Loader2Icon, PlayCircle, Settings, TrendingUp } from 'lucide-react';
import CourseImage from '@/components/CourseImage';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'
import { toast } from 'sonner';

function CourseInfo({ course, viewCourse }) {
    const courseLayout = course?.courseJson?.course;
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const GenerateCourseContent = async () => {
        setLoading(true);
        try {
            const result = await axios.post('/api/generate-course-content', {
                courseJson: courseLayout,
                courseTitle: course?.name,
                courseId: course?.cid
            });
            setLoading(false);
            router.replace('/workspace');
            toast.success('Course Generated Successfully!');
        } catch (e) {
            console.log(e);
            setLoading(false);
            toast.error('Failed to generate course content. Please try again.');
        }
    }

    const stats = [
        {
            icon: Clock,
            label: 'Duration',
            value: '2 Hours',
            color: 'text-blue-400',
            bg: 'bg-blue-500/10 border-blue-500/20',
        },
        {
            icon: Book,
            label: 'Chapters',
            value: `${courseLayout?.chapters?.length || 0} Chapters`,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10 border-emerald-500/20',
        },
        {
            icon: TrendingUp,
            label: 'Difficulty',
            value: courseLayout?.level || 'N/A',
            color: 'text-purple-400',
            bg: 'bg-purple-500/10 border-purple-500/20',
        },
    ];

    return (
        <div className='relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl backdrop-blur-sm p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start'>
            {/* Decorative glow */}
            <div className='pointer-events-none absolute -top-20 -left-20 h-60 w-60 rounded-full bg-purple-600/20 blur-[80px]' />
            <div className='pointer-events-none absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-pink-600/15 blur-[80px]' />

            {/* Left content */}
            <div className='relative flex-1 flex flex-col gap-5'>
                <div>
                    <h2 className='font-black text-3xl md:text-4xl text-white leading-tight'>
                        {courseLayout?.name}
                    </h2>
                    <p className='mt-2 text-white/55 leading-relaxed line-clamp-3'>
                        {courseLayout?.description}
                    </p>
                </div>

                {/* Stats row */}
                <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                    {stats.map(({ icon: Icon, label, value, color, bg }) => (
                        <div key={label} className={`flex items-center gap-3 p-3.5 rounded-2xl border ${bg} backdrop-blur-sm`}>
                            <Icon className={`h-5 w-5 ${color} flex-shrink-0`} />
                            <div>
                                <p className='text-[11px] font-semibold uppercase tracking-wider text-white/40'>{label}</p>
                                <p className={`text-sm font-bold ${color}`}>{value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* CTA Button */}
                {!viewCourse ? (
                    <Button
                        className='relative self-start rounded-xl px-7 py-6 text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.6)] disabled:opacity-60 disabled:scale-100'
                        onClick={GenerateCourseContent}
                        disabled={loading}
                    >
                        {loading ? (
                            <><Loader2Icon className='animate-spin h-4 w-4 mr-2' /> Generating Content…</>
                        ) : (
                            <><Settings className='h-4 w-4 mr-2' /> Generate Content</>
                        )}
                    </Button>
                ) : (
                    <Link href={'/course/' + course?.cid}>
                        <Button className='relative rounded-xl px-7 py-6 text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.6)]'>
                            <PlayCircle className='h-4 w-4 mr-2' /> Continue Learning
                        </Button>
                    </Link>
                )}
            </div>

            {/* Banner Image */}
            <div className='relative w-full md:w-72 lg:w-80 aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex-shrink-0'>
                <CourseImage
                    src={course?.bannerImageUrl}
                    alt={'Banner Image'}
                />
                <div className='absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent' />
            </div>
        </div>
    )
}

export default CourseInfo