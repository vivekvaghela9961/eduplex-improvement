import { v2 as cloudinary } from 'cloudinary';

function getCloudinaryConfig() {
    const rawUrl = process.env.CLOUDINARY_URL?.trim();
    if (!rawUrl) {
        throw new Error('CLOUDINARY_URL environment variable is not set.');
    }

    let parsed;
    try {
        parsed = new URL(rawUrl);
    } catch {
        throw new Error('CLOUDINARY_URL is not a valid URL.');
    }

    if (parsed.protocol !== 'cloudinary:') {
        throw new Error('CLOUDINARY_URL must use the cloudinary:// protocol.');
    }

    const cloudName = parsed.hostname;
    const apiKey = decodeURIComponent(parsed.username);
    const apiSecret = decodeURIComponent(parsed.password);

    if (!cloudName || !apiKey || !apiSecret) {
        throw new Error('CLOUDINARY_URL is missing cloud name, API key, or API secret.');
    }

    return { cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true };
}

export async function uploadImageBuffer(buffer, { folder = 'eduplex/course-banners', publicId } = {}) {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error('Cannot upload an empty image buffer.');
    }

    cloudinary.config(getCloudinaryConfig());

    const uploadOptions = {
        folder,
        resource_type: 'image',
        overwrite: true,
        ...(publicId ? { public_id: publicId } : {}),
    };

    const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, res) => {
            if (error) return reject(error);
            if (!res?.secure_url) return reject(new Error('Cloudinary did not return a secure_url.'));
            resolve(res);
        });
        stream.end(buffer);
    });

    return result.secure_url;
}
