import { SidebarProvider } from '@/components/ui/sidebar'
import React from 'react'
import AppSidebar from './_components/AppSidebar'
import AppHeader from './_components/AppHeader'


function WorkspaceProvider({ children }) {
  return (
    <SidebarProvider>
      <AppSidebar />

      <div className='flex flex-col w-full min-h-screen bg-background'>
        <AppHeader />
        <main className='flex-1 p-6 md:p-10'>
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}

export default WorkspaceProvider