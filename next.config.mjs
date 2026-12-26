/** @type {import('next').NextConfig} */
const nextConfig = {
    serverExternalPackages: ['pdf-parse', 'mammoth'],
    images: {
        // Allow external image domains
        remotePatterns: [
            { protocol: 'https', hostname: 'firebasestorage.googleapis.com' },
            { protocol: 'https', hostname: 'res.cloudinary.com' },
            { protocol: 'https', hostname: '**.hf.space' },
            { protocol: 'https', hostname: '**.huggingface.co' },
        ],
        // Allow data: URIs (base64 images) — needed for AI-generated banners
        dangerouslyAllowSVG: true,
        // Unoptimized allows serving data URIs through next/image
        unoptimized: process.env.NODE_ENV !== 'production',
    },
};

export default nextConfig;
