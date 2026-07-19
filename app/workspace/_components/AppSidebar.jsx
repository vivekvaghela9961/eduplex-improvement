"use client"
import React from 'react'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Book, Compass, LayoutDashboard, PencilRulerIcon, Sparkles, UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import AddNewCourseDialog from './AddNewCourseDialog'

const SideBarOptions = [
    { title: 'Dashboard', icon: LayoutDashboard, path: '/workspace' },
    { title: 'My Learning', icon: Book, path: '/workspace/my-learning' },
    { title: 'Explore Courses', icon: Compass, path: '/workspace/explore' },
    { title: 'AI Tools', icon: PencilRulerIcon, path: '/workspace/ai-tools' },
    { title: 'Profile', icon: UserRound, path: '/workspace/profile' },
]

function AppSidebar() {
    const path = usePathname();

    return (
        <Sidebar className='border-r border-border/60'>
            {/* Logo */}
            <SidebarHeader className='p-5 pb-3'>
                <Link href='/workspace' className='flex items-center gap-2.5 group'>
                    <div className='flex h-9 w-9 items-center justify-center rounded-xl
                        gradient-primary shadow-lg shadow-pink-500/20
                        group-hover:shadow-pink-500/40 transition-all duration-300'>
                        <Sparkles className='h-5 w-5 text-white' />
                    </div>
                    <span className='text-lg font-extrabold tracking-tight gradient-text'>
                        Eduplex
                    </span>
                </Link>
            </SidebarHeader>

            <SidebarContent className='px-3'>
                {/* Create button */}
                <SidebarGroup className='pb-2'>
                    <AddNewCourseDialog>
                        <Button
                            className='w-full rounded-xl py-5 text-sm font-semibold text-white
                                gradient-primary shadow-md shadow-pink-500/20
                                hover:shadow-pink-500/40 hover:scale-[1.02]
                                transition-all duration-300 ring-0 border-0'
                        >
                            <Sparkles className='mr-2 h-4 w-4' />
                            Create New Course
                        </Button>
                    </AddNewCourseDialog>
                </SidebarGroup>

                <div className='my-1 h-px bg-border/60' />

                {/* Nav items */}
                <SidebarGroup className='pt-2'>
                    <SidebarGroupContent>
                        <SidebarMenu className='gap-1'>
                            {SideBarOptions.map((item, index) => {
                                const active = path === item.path;
                                return (
                                    <SidebarMenuItem key={index}>
                                        <SidebarMenuButton asChild className='p-0 h-auto'>
                                            <Link
                                                href={item.path}
                                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5
                                                    text-sm font-medium transition-all duration-200
                                                    ${active
                                                        ? 'gradient-primary text-white shadow-md shadow-pink-500/25'
                                                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                                                    }`}
                                            >
                                                <item.icon className={`h-5 w-5 flex-shrink-0
                                                    ${active ? 'text-white' : 'text-muted-foreground'}`}
                                                />
                                                <span>{item.title}</span>
                                                {active && (
                                                    <span className='ml-auto h-1.5 w-1.5 rounded-full bg-white/80' />
                                                )}
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* Footer */}
            <SidebarFooter className='p-4'>
                <div className='rounded-xl border border-border/60 bg-secondary/50 p-3'>
                    <p className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'>
                        Eduplex AI
                    </p>
                    <p className='mt-0.5 text-xs text-muted-foreground/70'>
                        Powered by Gemini AI
                    </p>
                </div>
            </SidebarFooter>
        </Sidebar>
    )
}

export default AppSidebar
