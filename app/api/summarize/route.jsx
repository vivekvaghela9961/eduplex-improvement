import { requireAuthenticatedUser } from "@/lib/auth";
import {
    flashcardsResponseSchema,
    parseJsonBody,
    summarizeSchema,
} from "@/lib/validation";
import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

const PROMPT = `You are a helpful assistant that summarizes text in very easy-to-understand language for a beginner.
Use the user's preferences below.
Output requirements depend on "format".
Length depends on "length".
User Preferences:
`;

const FLASHCARD_RESPONSE_SCHEMA = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            question: { type: Type.STRING },
            answer: { type: Type.STRING },
        },
        required: ["question", "answer"],
    },
};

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

        const model = "gemini-2.5-flash";
        const focusLine = preference?.trim()
            ? `Focus on: ${preference.trim()}`
            : "Focus on the most important ideas and actionable points.";

        const isFlashcards = normalizedFormat === "flashcards";
        const cardCount =
            normalizedLength === "short" ? 6 : normalizedLength === "long" ? 12 : 9;

        const config = isFlashcards
            ? {
                  responseMimeType: "application/json",
                  responseSchema: FLASHCARD_RESPONSE_SCHEMA,
                  temperature: 0.4,
              }
            : {
                  responseMimeType: "text/plain",
              };

        const promptText = isFlashcards
            ? [
                  `You are a study assistant. Create exactly ${cardCount} concise, beginner-friendly study flashcards (question and answer pairs) based strictly on the text below.`,
                  focusLine,
                  `Rules:`,
                  `- Keep each question clear and specific (1 sentence).`,
                  `- Keep each answer accurate and concise (1–3 sentences).`,
                  `- Cover the most important concepts, definitions, and takeaways.`,
                  ``,
                  `Text:`,
                  text.slice(0, 12000),
              ].join("\n")
            : (() => {
                  const formatInstruction =
                      normalizedFormat === "bullets"
                          ? "Return ONLY bullet points. No paragraph or takeaway line."
                          : normalizedFormat === "paragraph"
                              ? "Return ONLY a short, plain-language paragraph. No bullets or takeaway line."
                              : `Return:\n1) Bullet points\n2) A short plain-language paragraph\n3) A final line: "In simple words: <one-sentence takeaway>"`;

                  const lengthInstruction =
                      normalizedLength === "short"
                          ? "Use 3-5 bullet points or 4-6 sentences max."
                          : normalizedLength === "long"
                              ? "Use 8-12 bullet points or a more detailed paragraph."
                              : "Use 5-7 bullet points or a medium-length paragraph.";

                  return (
                      PROMPT +
                      `\n${focusLine}\nLength: ${normalizedLength}\nFormat: ${normalizedFormat}\n${lengthInstruction}\n${formatInstruction}\n\nText:\n` +
                      text.slice(0, 12000)
                  );
              })();

        const contents = [
            {
                role: "user",
                parts: [{ text: promptText }],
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

                const rawText =
                    response?.text?.trim() ||
                    response?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
                if (!rawText) {
                    throw new Error("Empty summary response.");
                }

                if (isFlashcards) {
                    let parsed;
                    try {
                        parsed = JSON.parse(rawText);
                    } catch {
                        throw new Error("Invalid JSON returned for flashcards.");
                    }
                    const validated = flashcardsResponseSchema.safeParse(parsed);
                    if (!validated.success) {
                        throw new Error("Generated flashcards did not match expected Q&A format.");
                    }
                    const flashcards = validated.data;
                    // Also provide readable plain text so the built-in voice reader works seamlessly
                    const summary = flashcards
                        .map((card, i) => `Q${i + 1}: ${card.question}\nA${i + 1}: ${card.answer}`)
                        .join("\n\n");
                    return NextResponse.json({ flashcards, format: "flashcards", summary });
                }

                return NextResponse.json({ summary: rawText });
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
            {
                error: isFlashcards
                    ? "Failed to generate flashcards. Please try again."
                    : "AI summarization failed. Please try again.",
            },
            { status: 500 }
        );
    } catch (error) {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
}
