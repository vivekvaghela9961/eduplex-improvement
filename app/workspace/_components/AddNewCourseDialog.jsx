import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Loader2Icon, Sparkles } from 'lucide-react'
import axios from 'axios'
import { useRouter } from 'next/navigation'


function AddNewCourseDialog({ children}) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        noOfChapters: 1,
        includeVideo: false,
        level: '',
        category: ''
    });

    const router = useRouter();

    const onHandleInputChange = (field, value) => {
        setFormData(prev=>({
            ...prev,
            [field]: value
        }));
        console.log(formData);
    }

    const onGenerate= async()=>{
        console.log(formData);
        const courseId = uuidv4(); 
        try{
        setLoading(true);
        const result = await axios.post('/api/generate-course-layout',{
            ...formData,
            courseId:courseId

        });
        console.log(result.data);  
        setLoading(false) 
        router.push('/workspace/edit-course/' + result.data?.courseId);
        }
        catch(e){
            setLoading(false);
            console.log(e);
        }
    }

    return (
        <Dialog>
            <DialogTrigger asChild>{ children }</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                <DialogTitle>Create New Course Using AI</DialogTitle>
                <DialogDescription asChild>
                    <div className='flex flex-col gap-4 mt-3'>
                        <div>
                            <label>Course Name</label>
                            <Input placeholder='Course Name' onChange={(event)=>onHandleInputChange('name', event?.target.value)} />
                        </div>
                        <div>
                            <label>Course Description (Optional)</label>
                            <Textarea placeholder='Course Description' onChange={(event)=>onHandleInputChange('description', event?.target.value)} />
                        </div>
                        <div>
                            <label>No. Of Chapters</label>
                            <Input placeholder='Number of Chapters' type='number' onChange={(event)=>onHandleInputChange('noOfChapters', event?.target.value)}  />
                        </div>
                        <div className='flex gap-3 items-center'>
                            <label>Include Video</label>
                            <Switch onCheckedChange={(checked)=>onHandleInputChange('includeVideo', !formData?.includeVideo)} />
                        </div>
                        <div>
                            <label>Difficulty Level</label>
                            <Select onValueChange={(value)=>onHandleInputChange('level', value)}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Difficulty Level" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                <SelectItem value="beginner">Beginner</SelectItem>
                                <SelectItem value="intermediate">Intermediate</SelectItem>
                                <SelectItem value="advanced">Advanced </SelectItem>
                                </SelectGroup>
                            </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <label>Category</label>
                            <Input placeholder='Category (Seperated by Comma)' onChange={(event)=>onHandleInputChange('category', event?.target.value)} />
                        </div>
                        <div className='mt-5'>
                            <Button className={'w-full rounded-xl p-6 text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 ring-1 ring-white/10 transition-all duration-300 hover:ring-pink-400/60 hover:ring-2'} onClick={onGenerate} disabled={loading}> {loading?<Loader2Icon className='animate-spin'/> : <Sparkles />} Generate Course </Button>
                        </div>
                    </div>
                </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    )
    }

export default AddNewCourseDialog