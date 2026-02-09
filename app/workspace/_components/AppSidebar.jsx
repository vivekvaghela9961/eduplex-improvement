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
import { Book, Compass, HandCoins, LayoutDashboard, PencilRulerIcon, UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import AddNewCourseDialog from './AddNewCourseDialog'

//here you add any sidebar section
const SideBarOptions=[
    {
        title:'Dashboard',
        icon:LayoutDashboard,
        path:'/workspace'
    },
    {
        title:'My Learning',
        icon: Book,
        path:'/workspace/my-courses'
    },
    {
        title:'Explore Courses',
        icon: Compass,
        path:'/workspace/explore'
    },
    {
        title:'AI Tools',
        icon:PencilRulerIcon,
        path:'/workspace/ai-tools'
    },
    {
        title:'Billing',
        icon:HandCoins,
        path:'/workspace/billing'
    },
    {
        title:'Profile',
        icon:UserRound,
        path:'/workspace/profile'
    }
]

function AppSidebar() {

    const path= usePathname();
    
//change the shadow color of current section
  return (
    <Sidebar>
        <SidebarHeader className={'p-4'}>
            <Image src={'/logo.svg'} alt='logo' width={130} height={120} />
        </SidebarHeader>
        <SidebarContent>
            <SidebarGroup>
                <AddNewCourseDialog>
                    <Button>Create New Course</Button>
                </AddNewCourseDialog>
            </SidebarGroup>

            <SidebarGroup>
                <SidebarGroupContent>
                    <SidebarMenu>
                        {SideBarOptions.map((item, index)=>(
                            <SidebarMenuItem key={index}>
                                <SidebarMenuButton asChild className={'p-5'}>
                                    <Link href={item.path} className={`text-[17px]
                                        ${path.includes(item.path) && 'text-primary bg-pink-50'}`}> 
                                        
                                        <item.icon className='h-7 w-7' />
                                        
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
        </SidebarContent>
        <SidebarFooter />
    </Sidebar>
  )
}

export default AppSidebar