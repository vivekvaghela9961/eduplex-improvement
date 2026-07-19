"use client"
import { SidebarTrigger } from '@/components/ui/sidebar'
import { UserButton } from '@clerk/nextjs'
import { Moon, Sun, Sparkles, ArrowLeft } from 'lucide-react'
import React from 'react'
import { useTheme } from '@/app/provider'
import Link from 'next/link'

function AppHeader({ hideSidebar = false }) {
  const { dark, toggleDark } = useTheme();

  return (
    <header className='sticky top-0 z-30 flex h-16 items-center justify-between
      border-b border-border/60 bg-background/80 px-4 backdrop-blur-md
      supports-[backdrop-filter]:bg-background/60'>

      <div className='flex items-center gap-2'>
        {!hideSidebar && (
          <SidebarTrigger className='text-muted-foreground hover:text-foreground' />
        )}
        {hideSidebar && (
          <div className='flex items-center gap-3'>
            <Link href='/workspace' className='flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200'>
              <ArrowLeft className='h-4 w-4' />
              <span className='hidden sm:inline'>Back</span>
            </Link>
            <div className='w-px h-5 bg-border' />
            <Link href='/workspace' className='flex items-center gap-2 group'>
              <div className='flex h-7 w-7 items-center justify-center rounded-lg
                gradient-primary shadow-sm shadow-pink-500/20'>
                <Sparkles className='h-3.5 w-3.5 text-white' />
              </div>
              <span className='text-sm font-extrabold tracking-tight gradient-text'>Eduplex</span>
            </Link>
          </div>
        )}
      </div>

      <div className='flex items-center gap-3'>
        {/* Dark mode toggle */}
        <button
          onClick={toggleDark}
          aria-label='Toggle dark mode'
          className='relative flex h-9 w-9 items-center justify-center rounded-full
            border border-border bg-secondary text-muted-foreground
            transition-all duration-200 hover:border-primary/40 hover:text-primary
            hover:shadow-[0_0_12px_rgba(168,85,247,0.3)]'
        >
          {dark
            ? <Sun className='h-[18px] w-[18px] transition-transform duration-300 rotate-0' />
            : <Moon className='h-[18px] w-[18px] transition-transform duration-300 rotate-0' />
          }
        </button>

        <UserButton
          appearance={{
            elements: {
              avatarBox: 'h-9 w-9 ring-2 ring-primary/30 hover:ring-primary/60 transition-all duration-200',
            },
          }}
        />
      </div>
    </header>
  )
}

export default AppHeader