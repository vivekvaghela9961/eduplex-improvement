// import { db } from '@/config/db';
// import { coursesTable } from '@/config/schema';
// import { currentUser } from '@clerk/nextjs/server';
// import { GoogleGenAI } from '@google/genai';
// import axios from 'axios';
// import { NextResponse } from 'next/server';
// import { InferenceClient } from "@huggingface/inference";


// const PROMPT = `Genrate Learning Course depends on following details. In which Make sure to add Course Name, Description, Chapter Name, Image Prompt (Create a modern, flat-style 2D digital illustration representing user Topic. Include UI/UX elements such as mockup screens, text blocks, icons, buttons, and creative workspace tools. Add symbolic elements related to user Course, like sticky notes, design components, and visual aids. Use a vibrant color palette (blues, purples, oranges) with a clean, professional look. The illustration should feel creative, tech-savvy, and educational, ideal for visualizing concepts in user Course) for Course Banner in 3d format, Topic under each chapters, Duration for each chapters etc, in JSON format only

// Schema:

// {
//     "course": {
//         "name": "string",
//         "description": "string",
//         "category": "string",
//         "level": "string",
//         "includeVideo": "boolean",
//         "noOfChapters": "number",
//         "bannerImagePrompt": "string"
//         "chapters": [
//             {
//             "chapterName": "string",
//             "duration": "string",
//             "topics": [
//             "string"
//             ],
//             "imagePrompt": "string"
//             }
//         ]
//     }
// }

// ,User Input:

// `

// export async function POST(req) {
//     const { courseId, ...formData } = await req.json();

//     const user = await currentUser();

//     let JSONResp;
//     try {
//         JSONResp = await GenerateCourseJson(formData);
//     } catch (error) {
//         console.error('Course JSON generation failed, using fallback.', {
//             message: error?.message,
//             status: error?.status || error?.response?.status,
//         });
//         JSONResp = BuildFallbackCourseJson(formData);
//     }

//     const ImagePrompt = JSONResp?.course?.bannerImagePrompt;

//     // generate Image for Course Banner
//     const bannerImageUrl = await GenerateImage(ImagePrompt);

//     // Save to Database
//     await db.insert(coursesTable).values({
//         ...formData,
//         courseJson: JSONResp,
//         userEmail: user?.primaryEmailAddress?.emailAddress,
//         cid: courseId,
//         bannerImageUrl: bannerImageUrl,
//     });

//     return NextResponse.json({ courseId: courseId });
// }

// const GenerateCourseJson = async (formData) => {
//     const ai = new GoogleGenAI({
//         apiKey: process.env['GEMINI_API_KEY'],
//     });
//     const config = {
//         responseMimeType: 'text/plain',
//     };
//     const model = 'gemini-2.5-flash';
//     const contents = [
//         {
//             role: 'user',
//             parts: [
//                 {
//                     text: PROMPT + JSON.stringify(formData),
//                 },
//             ],
//         },
//     ];

//     const maxAttempts = 3;
//     let lastError;
//     for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
//         try {
//             const response = await ai.models.generateContent({
//                 model,
//                 config,
//                 contents,
//             });

//             const rawResp = response?.text || response?.candidates?.[0]?.content?.parts?.[0]?.text;
//             if (!rawResp) {
//                 throw new Error('Empty model response');
//             }

//             // Extract JSON robustly — handles markdown code fences
//             let rawJson = rawResp;
//             const jsonMatch = rawResp.match(/\{[\s\S]*\}/);
//             if (jsonMatch) {
//                 rawJson = jsonMatch[0];
//             } else {
//                 rawJson = rawResp.replace(/```json/g, '').replace(/```/g, '').trim();
//             }
//             const jsonResp = JSON.parse(rawJson);
//             return jsonResp;
//         } catch (error) {
//             lastError = error;
//             const status = error?.status || error?.response?.status;
//             const isRetryable = status === 503 || status === 429;
//             if (!isRetryable || attempt === maxAttempts) {
//                 throw error;
//             }

//             const delayMs = 600 * attempt * attempt;
//             await new Promise((resolve) => setTimeout(resolve, delayMs));
//         }
//     }

//     throw lastError || new Error('Unknown error');
// };

// const BuildFallbackCourseJson = (formData) => {
//     const name = formData?.name || 'Untitled Course';
//     const description = formData?.description || '';
//     const category = formData?.category || '';
//     const level = formData?.level || 'Beginner';
//     const includeVideo = Boolean(formData?.includeVideo);
//     const noOfChapters = Number(formData?.noOfChapters || 0);

//     const chapters = Array.from({ length: noOfChapters || 1 }).map((_, index) => ({
//         chapterName: `Chapter ${index + 1}`,
//         duration: '45 Minutes',
//         topics: ['Topic 1', 'Topic 2', 'Topic 3'],
//         imagePrompt:
//             'Create a modern, flat-style 2D digital illustration with UI/UX elements, icons, and workspace tools. Use a vibrant palette and a clean, professional look.',
//     }));

//     return {
//         course: {
//             name,
//             description,
//             category,
//             level,
//             includeVideo,
//             noOfChapters: noOfChapters || chapters.length,
//             bannerImagePrompt:
//                 'Create a modern, flat-style 2D digital illustration representing the course topic with UI/UX elements, icons, and workspace tools. Use a vibrant palette and a clean, professional look.',
//             chapters,
//         },
//     };
// };


// const GenerateImage = async (imagePrompt) => {
//     try {
//         const hf = new InferenceClient(process.env.HF_TOKEN);
//         const blob = await hf.textToImage({
//             model: 'stabilityai/stable-diffusion-xl-base-1.0',
//             inputs: imagePrompt
//         });

//         const arrayBuffer = await blob.arrayBuffer();
//         const base64 = Buffer.from(arrayBuffer).toString('base64');
//         return `data:image/png;base64,${base64}`;
//     } catch (error) {
//         console.error("Image generation failed:", error);
//         return '/logo.png';
//     }
// }



import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import { uploadImageBuffer } from '@/lib/cloudinary';
import { generateCourseLayoutSchema, parseJsonBody } from '@/lib/validation';
import { GoogleGenAI } from '@google/genai';
import axios from 'axios';
import { NextResponse } from 'next/server';

const PROMPT = `Genrate Learning Course depends on following details. In which Make sure to add Course Name, Description, Chapter Name, Image Prompt (Create a modern, flat-style 2D digital illustration representing user Topic. Include UI/UX elements such as mockup screens, text blocks, icons, buttons, and creative workspace tools. Add symbolic elements related to user Course, like sticky notes, design components, and visual aids. Use a vibrant color palette (blues, purples, oranges) with a clean, professional look. The illustration should feel creative, tech-savvy, and educational, ideal for visualizing concepts in user Course) for Course Banner in 3d format, Topic under each chapters, Duration for each chapters etc, in JSON format only

Schema:

{
    "course": {
        "name": "string",
        "description": "string",
        "category": "string",
        "level": "string",
        "includeVideo": "boolean",
        "noOfChapters": "number",
        "bannerImagePrompt": "string"
        "chapters": [
            {
            "chapterName": "string",
            "duration": "string",
            "topics": [
            "string"
            ],
            "imagePrompt": "string"
            }
        ]
    }
}
    
,User Input:

`

export async function POST(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { data, errorResponse: validationError } = await parseJsonBody(
        req,
        generateCourseLayoutSchema
    );
    if (validationError) return validationError;

    const { courseId, ...formData } = data;

    let JSONResp;
    try {
        JSONResp = await GenerateCourseJson(formData);
    } catch (error) {
        console.error('Course JSON generation failed, using fallback.', {
            message: error?.message,
            status: error?.status || error?.response?.status,
        });
        JSONResp = BuildFallbackCourseJson(formData);
    }

    const ImagePrompt = JSONResp?.course?.bannerImagePrompt;

    // generate Image for Course Banner
    const bannerImageUrl = await GenerateImage(ImagePrompt, courseId);

    // Save to Database
    await db.insert(coursesTable).values({
        ...formData,
        courseJson: JSONResp,
        userEmail: email,
        cid: courseId,
        bannerImageUrl: bannerImageUrl,
    });

    return NextResponse.json({ courseId: courseId });
}

const GenerateCourseJson = async (formData) => {
    const ai = new GoogleGenAI({
        apiKey: process.env['GEMINI_API_KEY'],
    });
    const config = {
        responseMimeType: 'text/plain',
    };
    const model = 'gemini-2.5-flash';
    const contents = [
        {
            role: 'user',
            parts: [
                {
                    text: PROMPT + JSON.stringify(formData),
                },
            ],
        },
    ];

    const maxAttempts = 3;
    let lastError;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            const response = await ai.models.generateContent({
                model,
                config,
                contents,
            });

            const rawResp = response?.text || response?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawResp) {
                throw new Error('Empty model response');
            }

            // Extract JSON robustly — handles markdown code fences
            let rawJson = rawResp;
            const jsonMatch = rawResp.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                rawJson = jsonMatch[0];
            } else {
                rawJson = rawResp.replace(/```json/g, '').replace(/```/g, '').trim();
            }
            const jsonResp = JSON.parse(rawJson);
            return jsonResp;
        } catch (error) {
            lastError = error;
            const status = error?.status || error?.response?.status;
            const isRetryable = status === 503 || status === 429;
            if (!isRetryable || attempt === maxAttempts) {
                throw error;
            }

            const delayMs = 600 * attempt * attempt;
            await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
    }

    throw lastError || new Error('Unknown error');
};

const BuildFallbackCourseJson = (formData) => {
    const name = formData?.name || 'Untitled Course';
    const description = formData?.description || '';
    const category = formData?.category || '';
    const level = formData?.level || 'Beginner';
    const includeVideo = Boolean(formData?.includeVideo);
    const noOfChapters = Number(formData?.noOfChapters || 0);

    const chapters = Array.from({ length: noOfChapters || 1 }).map((_, index) => ({
        chapterName: `Chapter ${index + 1}`,
        duration: '45 Minutes',
        topics: ['Topic 1', 'Topic 2', 'Topic 3'],
        imagePrompt:
            'Create a modern, flat-style 2D digital illustration with UI/UX elements, icons, and workspace tools. Use a vibrant palette and a clean, professional look.',
    }));

    return {
        course: {
            name,
            description,
            category,
            level,
            includeVideo,
            noOfChapters: noOfChapters || chapters.length,
            bannerImagePrompt:
                'Create a modern, flat-style 2D digital illustration representing the course topic with UI/UX elements, icons, and workspace tools. Use a vibrant palette and a clean, professional look.',
            chapters,
        },
    };
};

/**
 * Generates a banner image using Pollinations.ai and uploads it to Cloudinary.
 * Returns the HTTPS Cloudinary URL, or falls back to '/logo.png' on failure.
 */
const GenerateImage = async (imagePrompt, courseId) => {
    try {
        const encodedPrompt = encodeURIComponent(imagePrompt || 'educational learning concept illustration');
        const width = 1024;
        const height = 576; // 16:9 aspect ratio, ideal for course banner
        const seed = Math.floor(Math.random() * 999999);

        // Pollinations.ai endpoint using the flux model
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
        return await uploadImageBuffer(imageBuffer, {
            folder: 'eduplex/course-banners',
            publicId: courseId,
        });
    } catch (error) {
        console.error("Course banner generation/upload failed:", error?.message || error);
        return '/logo.png';
    }
};