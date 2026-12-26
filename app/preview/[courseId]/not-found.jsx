import { Button } from '@/components/ui/button';
import { Compass } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

export default function CoursePreviewNotFound() {
    return (
        <div className='min-h-screen bg-[#05050a] text-white flex flex-col items-center justify-center px-6 text-center'>
            <div className='mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-500/30 bg-purple-500/15'>
                <Compass className='h-8 w-8 text-purple-300' />
            </div>
            <h1 className='text-2xl font-black text-white'>Course not found</h1>
            <p className='mt-2 max-w-sm text-sm text-white/55'>
                This course syllabus may have been removed or hasn&apos;t been published yet.
            </p>
            <div className='mt-6 flex gap-3'>
                <Link href='/'>
                    <Button variant='outline' className='rounded-xl border-white/15 bg-white/5 text-white hover:bg-white/10'>
                        Back to Home
                    </Button>
                </Link>
                <Link href='/sign-in'>
                    <Button className='rounded-xl gradient-primary text-white font-semibold'>
                        Sign In
                    </Button>
                </Link>
            </div>
        </div>
    );
}
