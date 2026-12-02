import { Type, type Schema } from "@google/genai";
import { guardAiRequest } from "@/lib/guard";
import { createGemini, geminiErrorResponse } from "@/lib/gemini";
import {
    SECTION_LABELS,
    isNotesMode,
    isSectionKey,
    type NotesMode,
    type SectionKey,
} from "@/lib/notes-modes";
import {
    INTRO,
    MODE_RULES,
    NOTES_RULES,
    SECTION_SCHEMAS,
    SECTION_VALIDATORS,
} from "@/lib/notes-schema";

const MIN_CHARS = 40;
const MAX_CHARS = 40000;
const MAX_NOTES_JSON = 30000;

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
    let section: SectionKey | null = null;
    let notesJson = "";
    try {
        const body = await request.json();
        material = typeof body?.material === "string" ? body.material.trim() : "";
        if (isNotesMode(body?.mode)) mode = body.mode;
        if (isSectionKey(body?.section)) section = body.section;
        if (typeof body?.notes === "object" && body.notes !== null) {
            notesJson = JSON.stringify(body.notes).slice(0, MAX_NOTES_JSON);
        }
    } catch {
        return Response.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    if (!section || !notesJson) {
        return Response.json({ error: "Please choose a section to regenerate." }, { status: 400 });
    }
    if (material.length < MIN_CHARS || material.length > MAX_CHARS) {
        return Response.json({ error: "The study material is missing or too long." }, { status: 400 });
    }

    const schema: Schema = {
        type: Type.OBJECT,
        properties: { value: SECTION_SCHEMAS[section] },
        required: ["value"],
    };

    try {
        const ai = createGemini(apiKey);
        const response = await ai.generateContent({
            model,
            contents: `<material>\n${material}\n</material>\n\n<current_notes>\n${notesJson}\n</current_notes>`,
            config: {
                systemInstruction: `${INTRO}

You are rewriting ONE section of notes that already exist: "${section}" (${SECTION_LABELS[section]}). Return only {"value": <the new section>} in the usual format. Write a fresh version with different wording and, where the material allows, different examples. Keep it consistent with the other sections shown in <current_notes>, and follow the rules below for this section.

${MODE_RULES[mode]}

${NOTES_RULES}`,
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });

        let value: unknown;
        try {
            value = (JSON.parse(response.text ?? "") as { value?: unknown }).value;
        } catch {
            value = undefined;
        }

        if (value === undefined || !SECTION_VALIDATORS[section](value)) {
            console.error("Notes section: model returned an unexpected shape.");
            return Response.json(
                { error: "That section couldn't be regenerated. Please try again." },
                { status: 502 },
            );
        }

        return Response.json({ section, value });
    } catch (err) {
        return geminiErrorResponse(err);
    }
}