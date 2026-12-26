import { GoogleGenAI } from '@google/genai';
import axios from 'axios';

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
`;

const YOUTUBE_BASE_URL = 'https://www.googleapis.com/youtube/v3/search';

export function isChapterGenerated(entry) {
    return Boolean(
        entry &&
        typeof entry === 'object' &&
        Array.isArray(entry?.courseData?.topics) &&
        entry.courseData.topics.length > 0
    );
}

export function normalizeCourseContentArray(existingContent, totalChapters) {
    const arr = Array.isArray(existingContent) ? [...existingContent] : [];
    while (arr.length < totalChapters) {
        arr.push(null);
    }
    return arr;
}

export function countCompletedChapters(contentArray, totalChapters) {
    if (!Array.isArray(contentArray)) return 0;
    let count = 0;
    const limit = Math.min(contentArray.length, totalChapters);
    for (let i = 0; i < limit; i += 1) {
        if (isChapterGenerated(contentArray[i])) count += 1;
    }
    return count;
}

async function getYoutubeVideos(topic) {
    if (!process.env.YOUTUBE_API_KEY || !topic) return [];

    const resp = await axios.get(YOUTUBE_BASE_URL, {
        params: {
            part: 'snippet',
            q: topic,
            type: 'video',
            maxResults: 4,
            key: process.env.YOUTUBE_API_KEY,
        },
        timeout: 15000,
    });

    const items = Array.isArray(resp.data?.items) ? resp.data.items : [];
    return items
        .filter((item) => item?.id?.videoId)
        .map((item) => ({
            videoId: item.id.videoId,
            title: item?.snippet?.title || '',
        }));
}

function parseChapterJson(rawResp) {
    let rawJson = rawResp;
    const jsonMatch = rawResp.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        rawJson = jsonMatch[0];
    } else {
        rawJson = rawResp.replace(/```json/g, '').replace(/```/g, '').trim();
    }
    return JSON.parse(rawJson);
}

export async function generateSingleChapter(chapter, { includeVideo = true } = {}) {
    const ai = new GoogleGenAI({
        apiKey: process.env['GEMINI_API_KEY'],
    });

    const contents = [
        {
            role: 'user',
            parts: [{ text: PROMPT + JSON.stringify(chapter) }],
        },
    ];

    const maxAttempts = 3;
    let lastError;
    let courseData;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                config: { responseMimeType: 'text/plain' },
                contents,
            });

            const rawResp =
                response?.text || response?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawResp) {
                throw new Error('Empty AI response for chapter');
            }

            const parsed = parseChapterJson(rawResp);
            if (!parsed || !Array.isArray(parsed.topics) || parsed.topics.length === 0) {
                throw new Error('AI returned chapter JSON without topics');
            }

            courseData = {
                chapterName: parsed.chapterName || chapter?.chapterName,
                topics: parsed.topics,
            };
            break;
        } catch (error) {
            lastError = error;
            const status = error?.status || error?.response?.status;
            const isRetryable = status === 429 || status === 503;
            if (!isRetryable || attempt === maxAttempts) {
                throw error;
            }
            const delayMs = 800 * attempt * attempt;
            await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
    }

    if (!courseData) {
        throw lastError || new Error(`Failed to generate chapter: ${chapter?.chapterName}`);
    }

    let youtubeVideo = [];
    if (includeVideo) {
        try {
            youtubeVideo = await getYoutubeVideos(chapter?.chapterName);
        } catch (ytError) {
            console.error(
                `YouTube lookup failed for chapter "${chapter?.chapterName}":`,
                ytError?.message || ytError
            );
        }
    }

    return { youtubeVideo, courseData };
}
