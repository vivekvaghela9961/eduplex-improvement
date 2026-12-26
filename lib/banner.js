import axios from 'axios';
import { uploadImageBuffer } from '@/lib/cloudinary';

/**
 * Generates a 16:9 banner image with Pollinations.ai (flux) and uploads it to Cloudinary.
 * Returns the HTTPS Cloudinary secure_url. Throws on generation or upload failure.
 */
export async function generateAndUploadBanner(imagePrompt, courseId) {
    const promptText =
        typeof imagePrompt === 'string' && imagePrompt.trim().length > 0
            ? imagePrompt.trim()
            : 'modern flat-style 2D educational learning course illustration with vibrant colors';

    const encodedPrompt = encodeURIComponent(promptText);
    const width = 1024;
    const height = 576; // 16:9 aspect ratio, ideal for course banner
    const seed = Math.floor(Math.random() * 999999);

    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&model=flux&nologo=true&seed=${seed}`;

    const response = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 30000,
    });

    const contentType = response.headers['content-type'] || '';
    if (!contentType.startsWith('image/')) {
        throw new Error(`Unexpected image response content-type: ${contentType || 'unknown'}`);
    }

    const imageBuffer = Buffer.from(response.data);
    return uploadImageBuffer(imageBuffer, {
        folder: 'eduplex/course-banners',
        publicId: courseId,
    });
}
