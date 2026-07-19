import { UserProfile } from '@clerk/nextjs'
import { UserRound } from 'lucide-react'
import React from 'react'

function Profile() {
  return (
    <div className='max-w-4xl mx-auto'>
      <div className='mb-6 flex items-center gap-3'>
        <div className='flex h-10 w-10 items-center justify-center rounded-xl
          gradient-primary shadow-md shadow-pink-500/20'>
          <UserRound className='h-5 w-5 text-white' />
        </div>
        <div>
          <h1 className='text-2xl font-bold text-foreground'>Manage Profile</h1>
          <p className='text-sm text-muted-foreground'>Update your account settings and preferences</p>
        </div>
      </div>
      <UserProfile routing="hash" />
    </div>
  )
}

export default Profile