import { NextResponse } from 'next/server';
import { z } from 'zod';

export const generateCourseLayoutSchema = z.object({
    courseId: z.string().trim().min(1, 'courseId is required'),
    name: z.string().trim().min(1, 'Course name is required').max(200, 'Course name is too long'),
    description: z.string().trim().max(2000).optional().default(''),
    noOfChapters: z.coerce
        .number()
        .int('Number of chapters must be a whole number')
        .min(1, 'At least 1 chapter is required')
        .max(20, 'Maximum 20 chapters allowed'),
    includeVideo: z.boolean().optional().default(false),
    level: z
        .string()
        .trim()
        .transform((val) => val.toLowerCase())
        .pipe(
            z.enum(['beginner', 'intermediate', 'advanced'], {
                error: 'Level must be beginner, intermediate, or advanced',
            })
        ),
    category: z.string().trim().max(300).optional().default(''),
});

const chapterSchema = z.looseObject({
    chapterName: z.string().trim().min(1, 'chapterName is required'),
    duration: z.string().optional(),
    topics: z.array(z.string()).optional(),
});

export const generateCourseContentSchema = z.object({
    courseId: z.string().trim().min(1, 'courseId is required'),
    courseTitle: z.string().trim().min(1).max(300).optional(),
    // Temporary fallback for legacy callers sending the misspelled key
    cousreTitle: z.string().trim().min(1).max(300).optional(),
    courseJson: z.looseObject({
        chapters: z.array(chapterSchema).min(1, 'At least one chapter is required'),
    }),
});

export const generateChapterSchema = z.object({
    courseId: z.string().trim().min(1, 'courseId is required'),
    chapterIndex: z.coerce
        .number()
        .int('chapterIndex must be a whole number')
        .min(0, 'chapterIndex must be >= 0'),
});

export const regenerateBannerSchema = z.object({
    customPrompt: z
        .string()
        .trim()
        .max(400, 'Custom prompt must not exceed 400 characters')
        .optional(),
});

export const regenerateChapterSchema = z.object({
    chapterIndex: z.coerce
        .number()
        .int('chapterIndex must be a whole number')
        .min(0, 'chapterIndex must be >= 0'),
});

const tutorMessageSchema = z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1, 'Message cannot be empty').max(2000, 'Message must not exceed 2,000 characters'),
});

export const courseTutorSchema = z.object({
    courseId: z.string().trim().min(1, 'courseId is required'),
    chapterIndex: z.coerce
        .number()
        .int('chapterIndex must be a whole number')
        .min(0, 'chapterIndex must be >= 0'),
    messages: z
        .array(tutorMessageSchema)
        .min(1, 'At least one message is required')
        .max(20, 'Conversation limit reached')
        .refine(
            (msgs) => msgs[msgs.length - 1]?.role === 'user',
            'Last message must be from the user'
        ),
});

export const generateQuizSchema = z.object({
    courseId: z.string().trim().min(1, 'courseId is required'),
    chapterIndex: z.coerce
        .number()
        .int('chapterIndex must be a whole number')
        .min(0, 'chapterIndex must be >= 0'),
    forceRegenerate: z.boolean().optional().default(false),
});

export const quizQuestionSchema = z.object({
    question: z.string().trim().min(1),
    options: z.array(z.string().trim().min(1)).length(4),
    correctIndex: z.number().int().min(0).max(3),
    explanation: z.string().trim().min(1),
});

export const generatedQuizSchema = z.array(quizQuestionSchema).min(5).max(5);

export const quizAttemptSchema = z
    .object({
        courseId: z.string().trim().min(1, 'courseId is required'),
        chapterIndex: z.coerce
            .number()
            .int('chapterIndex must be a whole number')
            .min(0, 'chapterIndex must be >= 0'),
        score: z.coerce
            .number()
            .int('score must be a whole number')
            .min(0, 'score must be >= 0'),
        totalQuestions: z.coerce
            .number()
            .int('totalQuestions must be a whole number')
            .min(1, 'totalQuestions must be >= 1')
            .max(50, 'totalQuestions must be <= 50'),
    })
    .refine((d) => d.score <= d.totalQuestions, {
        message: 'score cannot exceed totalQuestions',
        path: ['score'],
    });

export const enrollCoursePostSchema = z.object({
    courseId: z.string().trim().min(1, 'courseId is required'),
});

export const enrollCoursePutSchema = z.object({
    courseId: z.string().trim().min(1, 'courseId is required'),
    completedChapter: z.array(z.number().int().min(0, 'Chapter index must be >= 0')),
});

export const summarizeSchema = z.object({
    text: z
        .string()
        .trim()
        .min(1, 'Text is required.')
        .max(12000, 'Text must not exceed 12,000 characters.'),
    preference: z.string().trim().max(500).optional().default(''),
    length: z.enum(['short', 'medium', 'long']).optional().default('medium'),
    format: z
        .enum(['mixed', 'bullets', 'paragraph', 'flashcards'])
        .optional()
        .default('mixed'),
});

export const flashcardSchema = z.object({
    question: z.string().trim().min(1),
    answer: z.string().trim().min(1),
});

export const flashcardsResponseSchema = z.array(flashcardSchema).min(3).max(20);

export async function parseJsonBody(req, schema) {
    let rawBody;
    try {
        rawBody = await req.json();
    } catch {
        return {
            data: null,
            errorResponse: NextResponse.json(
                { error: 'Invalid JSON request body' },
                { status: 400 }
            ),
        };
    }

    const result = schema.safeParse(rawBody);
    if (!result.success) {
        const details = result.error.issues.map((issue) => ({
            field: issue.path.join('.') || 'body',
            message: issue.message,
        }));
        return {
            data: null,
            errorResponse: NextResponse.json(
                {
                    error: details[0]?.message || 'Invalid request payload',
                    details,
                },
                { status: 400 }
            ),
        };
    }

    return { data: result.data, errorResponse: null };
}
