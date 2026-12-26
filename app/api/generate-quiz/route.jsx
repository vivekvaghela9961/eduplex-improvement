import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import { buildChapterPlainText } from '@/lib/htmlText';
import {
    generatedQuizSchema,
    generateQuizSchema,
    parseJsonBody,
} from '@/lib/validation';
import { GoogleGenAI, Type } from '@google/genai';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const QUIZ_RESPONSE_SCHEMA = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            question: { type: Type.STRING },
            options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
            },
            correctIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
        },
        required: ['question', 'options', 'correctIndex', 'explanation'],
    },
};

export async function POST(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { data, errorResponse: validationError } = await parseJsonBody(
        req,
        generateQuizSchema
    );
    if (validationError) return validationError;

    const { courseId, chapterIndex, forceRegenerate } = data;

    const existingCourses = await db
        .select()
        .from(coursesTable)
        .where(eq(coursesTable.cid, courseId));

    const course = existingCourses[0];
    if (!course) {
        return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const courseContent = Array.isArray(course.courseContent) ? course.courseContent : [];
    const isPublished = courseContent.length > 0;
    if (course.userEmail !== email && !isPublished) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const chapter = courseContent[chapterIndex];
    if (
        !chapter ||
        !chapter?.courseData ||
        !Array.isArray(chapter?.courseData?.topics) ||
        chapter.courseData.topics.length === 0
    ) {
        return NextResponse.json(
            { error: 'Chapter content not available' },
            { status: 400 }
        );
    }

    // Return cached quiz if a valid 5-question quiz already exists on this chapter
    if (!forceRegenerate) {
        const cachedCheck = generatedQuizSchema.safeParse(chapter.quiz);
        if (cachedCheck.success) {
            return NextResponse.json({ quiz: cachedCheck.data, cached: true }, { status: 200 });
        }
    }

    const chapterName = chapter?.courseData?.chapterName || `Chapter ${chapterIndex + 1}`;
    const courseName = course?.courseJson?.course?.name || course?.name || 'Course';
    const courseLevel = course?.courseJson?.course?.level || course?.level || 'beginner';
    const lessonText = buildChapterPlainText(chapter, 12000);

    const prompt = [
        `Generate exactly 5 multiple-choice quiz questions to test comprehension of the chapter "${chapterName}" from the course "${courseName}" (difficulty: ${courseLevel}).`,
        `Rules:`,
        `- Every question must be grounded in the lesson content below.`,
        `- Each question must have exactly 4 distinct, plausible answer options.`,
        `- "correctIndex" must be an integer from 0 to 3 pointing to the correct option.`,
        `- "explanation" must briefly explain why the correct answer is right (1–2 clear sentences).`,
        `- Vary difficulty slightly across conceptual understanding and practical application.`,
        ``,
        `--- CHAPTER LESSON CONTENT ---`,
        lessonText,
        `--- END LESSON CONTENT ---`,
    ].join('\n');

    try {
        const ai = new GoogleGenAI({
            apiKey: process.env['GEMINI_API_KEY'],
        });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            config: {
                responseMimeType: 'application/json',
                responseSchema: QUIZ_RESPONSE_SCHEMA,
                temperature: 0.4,
            },
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
        });

        const rawText =
            response?.text || response?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) {
            throw new Error('Empty quiz response from Gemini');
        }

        let parsedJson;
        try {
            parsedJson = JSON.parse(rawText);
        } catch {
            throw new Error('Gemini returned invalid JSON for quiz');
        }

        const validatedQuiz = generatedQuizSchema.safeParse(parsedJson);
        if (!validatedQuiz.success) {
            console.error('Quiz validation failed:', validatedQuiz.error.issues);
            throw new Error('Generated quiz did not match expected 5-question format');
        }

        const quiz = validatedQuiz.data;

        // Cache quiz inside courseContent[chapterIndex].quiz without modifying other chapters
        const nextContent = [...courseContent];
        nextContent[chapterIndex] = {
            ...chapter,
            quiz,
        };

        await db
            .update(coursesTable)
            .set({
                courseContent: nextContent,
                updatedAt: new Date(),
            })
            .where(eq(coursesTable.cid, courseId));

        return NextResponse.json({ quiz, cached: false }, { status: 200 });
    } catch (error) {
        console.error(`Quiz generation failed for course ${courseId} chapter ${chapterIndex}:`, error);
        const status = error?.status || error?.response?.status;
        if (status === 429) {
            return NextResponse.json(
                { error: 'Quiz rate limit reached. Please wait a moment and try again.' },
                { status: 429 }
            );
        }
        return NextResponse.json(
            { error: error?.message || 'Failed to generate chapter quiz' },
            { status: status === 503 ? 503 : 500 }
        );
    }
}
