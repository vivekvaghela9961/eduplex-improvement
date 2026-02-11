import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

const PROMPT = `Depends on Chapter name and Topic Generate content for each topic in HTML and give response in JSON format.
Schema:{
chapterName:<>,
{
topic:<>,
ocntent:<>
}
}
: User Input:
`
export async function POST(req) {
    const {courseJson,cousreTitle,courseId} = await req.json();

    const promises = courseJson?.chapters?.map(async (chapter) => {
        
        const ai = new GoogleGenAI({
        apiKey: process.env['GEMINI_API_KEY'],
    });
        const tools = [
    {
        googleSearch: {
        }
    },
    ];
    const config = {
        responseMimeType: 'text/plain',
    };
    const model = 'gemini-3-flash-preview';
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
    console.log(response.candidates[0].content.parts[0].text);
    const RawResp = response.candidates[0].content.parts[0].text
    const RawJson = RawResp.replace('```json', '').replace('```', '');
    const JSONResp = JSON.parse(RawJson);

    // get Youtube videos
    return JSONResp;
    })

    const CourseContent = await Promise.all(promises);

    return NextResponse.json({
        courseName : cousreTitle,
        CourseContent : CourseContent
    })
}