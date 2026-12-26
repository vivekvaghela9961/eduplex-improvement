import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { requireAuthenticatedUser } from '@/lib/auth';
import { generateCourseContentSchema, parseJsonBody } from '@/lib/validation';
import { GoogleGenAI } from '@google/genai';
import axios from 'axios';
import { and, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

const PROMPT = `Based on the following Chapter name and Topics, generate detailed content for each topic in HTML. The output must strictly be in valid JSON format following this schema:
{
  "chapterName": "Name of the chapter",
  "topics": [
    {
      "topic": "Name of the topic",
      "content": "Detailed HTML content for this topic. Use proper HTML tags like <h3>, <p>, <ul>, <li>, <strong>, etc. to format the text beautifully."
    }
  ]
}
User Input:
`
export async function POST(req) {
    try {
        const { email, errorResponse: authError } = await requireAuthenticatedUser();
        if (authError) return authError;

        const { data, errorResponse: validationError } = await parseJsonBody(
            req,
            generateCourseContentSchema
        );
        if (validationError) return validationError;

        const { courseJson, courseTitle, cousreTitle, courseId } = data;
        const resolvedCourseTitle = courseTitle ?? cousreTitle;

        const existingCourses = await db
            .select()
            .from(coursesTable)
            .where(eq(coursesTable.cid, courseId));

        const existingCourse = existingCourses[0];
        if (!existingCourse) {
            return NextResponse.json({ error: 'Course not found' }, { status: 404 });
        }
        if (existingCourse.userEmail !== email) {
            return NextResponse.json(
                { error: 'Forbidden: you do not own this course' },
                { status: 403 }
            );
        }

        const ai = new GoogleGenAI({
            apiKey: process.env['GEMINI_API_KEY'],
        });

        const config = {
            responseMimeType: 'text/plain',
        };
        // Using 2.5-flash which has higher rate limits and better reliability
        const model = 'gemini-2.5-flash';
        
        const CourseContent = [];

        // Execute sequentially to avoid triggering Gemini API rate limits (429 errors)
        for (const chapter of courseJson?.chapters || []) {
            try {
                const contents = [
                    {
                        role: 'user',
                        parts: [
                            {
                                text: PROMPT + JSON.stringify(chapter),
                            },
                        ],
                    },
                ];

                const response = await ai.models.generateContent({
                    model,
                    config,
                    contents,
                });
                
                const rawResp = response.text || response.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
                
                // Use regex to extract JSON object safely in case of extra text
                let rawJson = rawResp;
                const jsonMatch = rawResp.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    rawJson = jsonMatch[0];
                } else {
                    rawJson = rawResp.replace(/```json/g, '').replace(/```/g, '').trim();
                }

                let JSONResp;
                try {
                    JSONResp = JSON.parse(rawJson);
                } catch (e) {
                    console.error("JSON Parsing failed for chapter:", chapter.chapterName, "Raw:", rawJson);
                    JSONResp = { chapterName: chapter.chapterName, topics: [] };
                }

                // get Youtube videos without discarding generated chapter content on failure
                let youtubeData = [];
                try {
                    youtubeData = await GetYoutubeVideos(chapter?.chapterName);
                } catch (ytError) {
                    console.error(`YouTube lookup failed for chapter ${chapter?.chapterName}:`, ytError?.message || ytError);
                }
                
                CourseContent.push({
                    youtubeVideo: youtubeData,
                    courseData: JSONResp
                });
            } catch (chapterError) {
                console.error(`Error generating content for chapter ${chapter?.chapterName}:`, chapterError);
                // Push a fallback matching expected chapter schema so the whole process doesn't crash
                CourseContent.push({
                    youtubeVideo: [],
                    courseData: { chapterName: chapter?.chapterName, topics: [] }
                });
            }
            
            // Add a 4-second delay between generating each chapter to avoid hitting the Gemini Free Tier Rate Limits (429 Quota Exceeded)
            await new Promise(resolve => setTimeout(resolve, 4000));
        }

        //save to Database
        await db.update(coursesTable).set({
            courseContent: CourseContent
        }).where(and(eq(coursesTable.cid, courseId), eq(coursesTable.userEmail, email)));

        return NextResponse.json({
            courseName: resolvedCourseTitle || existingCourse.name,
            CourseContent: CourseContent
        });
    } catch (error) {
        console.error("Critical error in generate-course-content:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

const YOUTUBE_BASE_URL = 'https://www.googleapis.com/youtube/v3/search';
const GetYoutubeVideos = async (topic) => {
    const params = {
        part: 'snippet',
        q: topic,
        type: 'video',
        maxResults: 4,
        key: process.env.YOUTUBE_API_KEY,
    }

    const resp = await axios.get(YOUTUBE_BASE_URL, { params });
    const youtubeVideoListResp = resp.data.items;
    const youtubeVideoList = [];
    youtubeVideoListResp.forEach(item => {
        const data = {
            videoId: item.id?.videoId,
            title: item?.snippet?.title,
        }
        youtubeVideoList.push(data);
    })
    console.log('youtubeVideoList', youtubeVideoList);
    return youtubeVideoList;

}