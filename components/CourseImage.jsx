"use client"
import Image from 'next/image';

/**
 * CourseImage — handles both regular URLs and base64 data URIs
 * from AI-generated course banners.
 * 
 * - If src is a data: URI → uses a regular <img> tag (Next/Image blocks data URIs in some configs)  
 * - If src is a normal URL → uses next/image with fill for optimized loading
 * - Falls back to /logo.png if src is empty/broken
 */
export default function CourseImage({ src, alt = 'Course banner', className = '' }) {
    const isDataUri = src?.startsWith('data:');
    const isValid = src && src !== '/logo.png' && src.length > 4;

    if (!isValid) {
        return (
            <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900/40 to-indigo-900/40 ${className}`}>
                <img src="/logo.png" alt={alt} className="w-20 h-20 object-contain opacity-60" />
            </div>
        );
    }

    if (isDataUri) {
        return (
            <img
                src={src}
                alt={alt}
                className={`w-full h-full object-cover ${className}`}
            />
        );
    }

    return (
        <Image
            src={src}
            alt={alt}
            fill
            unoptimized
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
            sizes='(max-width: 768px) 100vw, 400px'
        />
    );
}
