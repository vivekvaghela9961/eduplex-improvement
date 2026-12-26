import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import { courseTutorSchema, parseJsonBody } from '@/lib/validation';
import { GoogleGenAI } from '@google/genai';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_CONTEXT_CHARS = 12000;
const MAX_HISTORY_MESSAGES = 10;

function stripHtmlToText(html) {
    if (typeof html !== 'string' || !html) return '';
    return html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr)\s*\/?>/gi, '\n')
        .replace(/<li[^>]*>/gi, '- ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
}

function buildChapterPlainText(chapter) {
    const chapterName = chapter?.courseData?.chapterName || 'Untitled Chapter';
    const topics = Array.isArray(chapter?.courseData?.topics)
        ? chapter.courseData.topics
        : [];

    const sections = topics.map((t, idx) => {
        const title = t?.topic || `Topic ${idx + 1}`;
        const body = stripHtmlToText(t?.content || '');
        return `## ${idx + 1}. ${title}\n${body}`;
    });

    const combined = `Chapter: ${chapterName}\n\n${sections.join('\n\n')}`.trim();
    return combined.length > MAX_CONTEXT_CHARS
        ? `${combined.slice(0, MAX_CONTEXT_CHARS)}\n\n[Lesson content truncated]`
        : combined;
}

export async function POST(req) {
    const { email, errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    const { data, errorResponse: validationError } = await parseJsonBody(
        req,
        courseTutorSchema
    );
    if (validationError) return validationError;

    const { courseId, chapterIndex, messages } = data;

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

    const chapterName = chapter?.courseData?.chapterName || `Chapter ${chapterIndex + 1}`;
    const courseName = course?.courseJson?.course?.name || course?.name || 'Course';
    const courseLevel = course?.courseJson?.course?.level || course?.level || 'beginner';
    const lessonContext = buildChapterPlainText(chapter);

    const systemInstruction = [
        `You are Eduplex's helpful AI Tutor assisting a student studying the course "${courseName}" (difficulty: ${courseLevel}), currently on chapter "${chapterName}".`,
        `Answer clearly and concisely in clean Markdown (use headings, bullet points, bold emphasis, and fenced code blocks where helpful).`,
        `Stay grounded in the lesson content below. If a question goes outside the current chapter, politely note that and provide brief, accurate outside context.`,
        ``,
        `--- CURRENT CHAPTER LESSON CONTENT ---`,
        lessonContext,
        `--- END LESSON CONTENT ---`,
    ].join('\n');

    // Keep the last 10 messages, ensuring history starts with a 'user' turn for Gemini
    const recentMessages = messages.slice(-MAX_HISTORY_MESSAGES);
    while (recentMessages.length > 0 && recentMessages[0].role !== 'user') {
        recentMessages.shift();
    }
    const contents = recentMessages.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
    }));

    try {
        const ai = new GoogleGenAI({
            apiKey: process.env['GEMINI_API_KEY'],
        });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction,
                temperature: 0.4,
            },
            contents,
        });

        const reply =
            response?.text?.trim() ||
            response?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        if (!reply) {
            throw new Error('Empty response from AI Tutor');
        }

        return NextResponse.json({ reply }, { status: 200 });
    } catch (error) {
        console.error('AI Tutor API failed:', error?.message || error);
        const status = error?.status || error?.response?.status;
        if (status === 429) {
            return NextResponse.json(
                { error: 'AI Tutor rate limit reached. Please wait a moment and try again.' },
                { status: 429 }
            );
        }
        return NextResponse.json(
            { error: 'Failed to reach AI Tutor. Please try again.' },
            { status: status === 503 ? 503 : 500 }
        );
    }
}
