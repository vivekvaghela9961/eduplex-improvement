import { requireAuthenticatedUser } from "@/lib/auth";
import { parseJsonBody, summarizeSchema } from "@/lib/validation";
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const PROMPT = `You are a helpful assistant that summarizes text in very easy-to-understand language for a beginner.
Use the user's preferences below.
Output requirements depend on "format".
Length depends on "length".
User Preferences:
`;

export async function POST(req) {
    try {
        const { errorResponse: authError } = await requireAuthenticatedUser();
        if (authError) return authError;

        const { data, errorResponse: validationError } = await parseJsonBody(
            req,
            summarizeSchema
        );
        if (validationError) return validationError;

        const { text, preference, length: normalizedLength, format: normalizedFormat } = data;

        const ai = new GoogleGenAI({
            apiKey: process.env["GEMINI_API_KEY"],
        });

        const config = {
            responseMimeType: "text/plain",
        };
        const model = "gemini-2.5-flash";
        const focusLine = preference?.trim()
            ? `Focus on: ${preference.trim()}`
            : "Focus on the most important ideas and actionable points.";

        const formatInstruction = (() => {
            if (normalizedFormat === "bullets") {
                return "Return ONLY bullet points. No paragraph or takeaway line.";
            }
            if (normalizedFormat === "paragraph") {
                return "Return ONLY a short, plain-language paragraph. No bullets or takeaway line.";
            }
            return `Return:
1) Bullet points
2) A short plain-language paragraph
3) A final line: "In simple words: <one-sentence takeaway>"`;
        })();

        const lengthInstruction =
            normalizedLength === "short"
                ? "Use 3-5 bullet points or 4-6 sentences max."
                : normalizedLength === "long"
                    ? "Use 8-12 bullet points or a more detailed paragraph."
                    : "Use 5-7 bullet points or a medium-length paragraph.";

        const contents = [
            {
                role: "user",
                parts: [
                    {
                        text:
                            PROMPT +
                            `\n${focusLine}\nLength: ${normalizedLength}\nFormat: ${normalizedFormat}\n${lengthInstruction}\n${formatInstruction}\n\nText:\n` +
                            text.slice(0, 12000),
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

                const summary = response?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
                if (!summary) {
                    throw new Error("Empty summary response.");
                }

                return NextResponse.json({ summary });
            } catch (error) {
                lastError = error;
                const status = error?.status || error?.response?.status;
                const retryable = status === 503 || status === 429;
                if (!retryable || attempt === maxAttempts) {
                    break;
                }
                const delayMs = 600 * attempt * attempt;
                await new Promise((resolve) => setTimeout(resolve, delayMs));
            }
        }

        console.error("Summarize API failed.", {
            message: lastError?.message,
            status: lastError?.status || lastError?.response?.status,
        });

        return NextResponse.json(
            { error: "AI summarization failed. Please try again." },
            { status: 500 }
        );
    } catch (error) {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
}
