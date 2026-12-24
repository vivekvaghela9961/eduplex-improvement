"use client"
import React, { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { v4 as uuidv4 } from 'uuid';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from '@/components/ui/button'
import { Loader2Icon, Sparkles, Video, BookOpen, Layers, Tag, AlignLeft } from 'lucide-react'
import axios from 'axios'
import { useRouter } from 'next/navigation'

const initialFormData = {
    name: '',
    description: '',
    noOfChapters: 5,
    includeVideo: false,
    level: '',
    category: ''
};

function AddNewCourseDialog({ children }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState(initialFormData);

    const router = useRouter();

    const onHandleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    }

    const onGenerate = async () => {
        const courseId = uuidv4();
        try {
            setLoading(true);
            const result = await axios.post('/api/generate-course-layout', {
                ...formData,
                courseId,
            });
            setLoading(false);
            setOpen(false);
            setFormData(initialFormData);
            router.push('/workspace/edit-course/' + result.data?.courseId);
        } catch (e) {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className='sm:max-w-lg rounded-2xl border border-border/60
                bg-card shadow-2xl p-0 overflow-hidden'>

                {/* Header strip */}
                <div className='gradient-primary px-6 py-5'>
                    <DialogHeader>
                        <div className='flex items-center gap-2 mb-1'>
                            <Sparkles className='h-5 w-5 text-white/80' />
                            <DialogTitle className='text-lg font-bold text-white'>
                                Create Course with AI
                            </DialogTitle>
                        </div>
                        <p className='text-sm text-white/70'>
                            Fill in the details and let AI build your course.
                        </p>
                    </DialogHeader>
                </div>

                {/* Form body */}
                <div className='flex flex-col gap-4 px-6 py-5'>

                    {/* Course Name */}
                    <div className='space-y-1.5'>
                        <label className='flex items-center gap-1.5 text-xs font-semibold
                            uppercase tracking-wider text-muted-foreground'>
                            <BookOpen className='h-3.5 w-3.5' /> Course Name
                        </label>
                        <Input
                            placeholder='e.g. React for Beginners'
                            className='rounded-xl border-border/60 bg-secondary/40 focus:border-primary/50'
                            onChange={e => onHandleInputChange('name', e.target.value)}
                        />
                    </div>

                    {/* Description */}
                    <div className='space-y-1.5'>
                        <label className='flex items-center gap-1.5 text-xs font-semibold
                            uppercase tracking-wider text-muted-foreground'>
                            <AlignLeft className='h-3.5 w-3.5' /> Description
                            <span className='normal-case font-normal text-muted-foreground/60'>(optional)</span>
                        </label>
                        <Textarea
                            placeholder='Brief description of your course…'
                            className='rounded-xl border-border/60 bg-secondary/40 focus:border-primary/50 resize-none h-20'
                            onChange={e => onHandleInputChange('description', e.target.value)}
                        />
                    </div>

                    {/* Two column: chapters + level */}
                    <div className='grid grid-cols-2 gap-3'>
                        <div className='space-y-1.5'>
                            <label className='flex items-center gap-1.5 text-xs font-semibold
                                uppercase tracking-wider text-muted-foreground'>
                                <Layers className='h-3.5 w-3.5' /> Chapters
                            </label>
                            <Input
                                placeholder='5'
                                type='number'
                                min={1}
                                max={20}
                                defaultValue={5}
                                className='rounded-xl border-border/60 bg-secondary/40 focus:border-primary/50'
                                onChange={e => onHandleInputChange('noOfChapters', e.target.value)}
                            />
                        </div>

                        <div className='space-y-1.5'>
                            <label className='text-xs font-semibold uppercase tracking-wider text-muted-foreground block'>
                                Difficulty
                            </label>
                            <Select onValueChange={value => onHandleInputChange('level', value)}>
                                <SelectTrigger className='rounded-xl border-border/60 bg-secondary/40 focus:border-primary/50'>
                                    <SelectValue placeholder='Level' />
                                </SelectTrigger>
                                <SelectContent className='rounded-xl border-border/60 bg-popover'>
                                    <SelectGroup>
                                        <SelectItem value='beginner'>Beginner</SelectItem>
                                        <SelectItem value='intermediate'>Intermediate</SelectItem>
                                        <SelectItem value='advanced'>Advanced</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Category */}
                    <div className='space-y-1.5'>
                        <label className='flex items-center gap-1.5 text-xs font-semibold
                            uppercase tracking-wider text-muted-foreground'>
                            <Tag className='h-3.5 w-3.5' /> Category
                        </label>
                        <Input
                            placeholder='e.g. Programming, Design, Business'
                            className='rounded-xl border-border/60 bg-secondary/40 focus:border-primary/50'
                            onChange={e => onHandleInputChange('category', e.target.value)}
                        />
                    </div>

                    {/* Include video toggle */}
                    {/* <div className='flex items-center justify-between rounded-xl
                        border border-border/60 bg-secondary/30 px-4 py-3'>
                        <div className='flex items-center gap-2'>
                            <Video className='h-4 w-4 text-primary' />
                            <div>
                                <p className='text-sm font-medium text-foreground'>Include Videos</p>
                                <p className='text-xs text-muted-foreground'>Add YouTube videos to chapters</p>
                            </div>
                        </div>
                        <Switch
                            onCheckedChange={() => onHandleInputChange('includeVideo', !formData.includeVideo)}
                            className='data-[state=checked]:bg-primary'
                        />
                    </div> */}

                    {/* Generate button */}
                    <Button
                        className='w-full rounded-xl py-5 text-sm font-semibold text-white
                            gradient-primary shadow-md shadow-pink-500/20
                            hover:shadow-pink-500/40 hover:scale-[1.02] transition-all duration-300
                            disabled:opacity-60 disabled:scale-100'
                        onClick={onGenerate}
                        disabled={loading}
                    >
                        {loading
                            ? <><Loader2Icon className='mr-2 h-4 w-4 animate-spin' /> Generating…</>
                            : <><Sparkles className='mr-2 h-4 w-4' /> Generate Course</>
                        }
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default AddNewCourseDialog