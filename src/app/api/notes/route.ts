import { guardAiRequest } from "@/lib/guard";
import { createGemini, geminiErrorResponse } from "@/lib/gemini";
import { isNotesMode, type NotesMode } from "@/lib/notes-modes";
import {
    INTRO,
    MODE_RULES,
    NOTES_RULES,
    NOTES_SCHEMA,
    isSmartNotes,
} from "@/lib/notes-schema";

const MIN_CHARS = 40;
const MAX_CHARS = 40000;

export async function POST(request: Request) {
    const guard = await guardAiRequest();
    if (!guard.ok) return guard.response;

    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL;

    if (!apiKey || !model) {
        return Response.json(
            { error: "Server is missing GEMINI_API_KEY or GEMINI_MODEL." },
            { status: 500 },
        );
    }

    let material = "";
    let mode: NotesMode = "detailed";
    try {
        const body = await request.json();
        material = typeof body?.material === "string" ? body.material.trim() : "";
        if (isNotesMode(body?.mode)) mode = body.mode;
    } catch {
        return Response.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    if (material.length < MIN_CHARS) {
        return Response.json(
            { error: `Please paste at least ${MIN_CHARS} characters of study material.` },
            { status: 400 },
        );
    }
    if (material.length > MAX_CHARS) {
        return Response.json(
            { error: `Material is too long (max ${MAX_CHARS} characters).` },
            { status: 400 },
        );
    }

    try {
        const ai = createGemini(apiKey);
        const response = await ai.generateContent({
            model,
            contents: `Convert the study material between the markers into structured notes.\n\n<material>\n${material}\n</material>`,
            config: {
                systemInstruction: `${INTRO}\n\n${MODE_RULES[mode]}\n\n${NOTES_RULES}`,
                responseMimeType: "application/json",
                responseSchema: NOTES_SCHEMA,
            },
        });

        let parsed: unknown;
        try {
            parsed = JSON.parse(response.text ?? "");
        } catch {
            parsed = null;
        }

        if (!isSmartNotes(parsed)) {
            console.error("Smart Notes: model returned an unexpected shape.");
            return Response.json(
                { error: "The notes couldn't be formatted. Please try again." },
                { status: 502 },
            );
        }

        return Response.json({ notes: parsed });
    } catch (err) {
        return geminiErrorResponse(err);
    }
}