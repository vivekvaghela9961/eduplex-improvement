"use client"
import { Button } from '@/components/ui/button';
import { Check, Share2 } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

export default function ShareCourseButton({
    courseId,
    size = 'sm',
    variant = 'outline',
    iconOnly = false,
    className = '',
}) {
    const [copied, setCopied] = useState(false);

    const handleShare = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!courseId || typeof window === 'undefined') return;
        const previewUrl = `${window.location.origin}/preview/${courseId}`;

        try {
            await navigator.clipboard.writeText(previewUrl);
            setCopied(true);
            toast.success('Public preview link copied!');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error('Could not copy preview link.');
        }
    };

    return (
        <Button
            type='button'
            size={iconOnly ? 'icon' : size}
            variant={variant}
            onClick={handleShare}
            title='Copy public preview link'
            aria-label='Share public course preview link'
            className={className}
        >
            {copied ? (
                <Check className='h-3.5 w-3.5 text-emerald-400' />
            ) : (
                <Share2 className='h-3.5 w-3.5' />
            )}
            {!iconOnly && (
                <span className='ml-1.5'>{copied ? 'Copied!' : 'Share Preview'}</span>
            )}
        </Button>
    );
}
