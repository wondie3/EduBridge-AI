import { GoogleGenAI, type GenerateContentParameters } from "@google/genai";
import { languageRule, readLanguage } from "@/lib/language";

// Pauses before retry 1 and retry 2 (a little random jitter is added).
const RETRY_DELAYS_MS = [700, 1800];

export function errorStatus(err: unknown): number | null {
    if (typeof err === "object" && err !== null) {
        const { status, code } = err as { status?: unknown; code?: unknown };
        if (typeof status === "number") return status;
        if (typeof code === "number") return code;
    }
    const message = err instanceof Error ? err.message : "";
    const match = /"code"\s*:\s*(\d{3})/.exec(message);
    return match ? Number(match[1]) : null;
}

function isNetworkError(err: unknown): boolean {
    const text = err instanceof Error ? `${err.name} ${err.message}` : String(err);
    return /fetch failed|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up|network|UND_ERR/i.test(
        text,
    );
}

function shouldRetry(err: unknown, attempt: number): boolean {
    const status = errorStatus(err);
    if (status === 429) return attempt === 0; // one retry for rate limits
    if (status !== null) return status === 408 || status >= 500;
    return isNetworkError(err);
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function withRetry<T>(run: () => Promise<T>): Promise<T> {
    for (let attempt = 0; ; attempt++) {
        try {
            return await run();
        } catch (err) {
            if (attempt >= RETRY_DELAYS_MS.length || !shouldRetry(err, attempt)) throw err;
            const delay = RETRY_DELAYS_MS[attempt] + Math.floor(Math.random() * 300);
            console.warn(`Gemini retry ${attempt + 1} after ${errorStatus(err) ?? "a network error"}`);
            await sleep(delay);
        }
    }
}

// Adds the student's chosen answer language to the request's instructions.
async function localize(params: GenerateContentParameters): Promise<GenerateContentParameters> {
    const rule = languageRule(await readLanguage());
    const current = params.config?.systemInstruction;
    if (!rule || typeof current !== "string") return params;
    return {
        ...params,
        config: { ...params.config, systemInstruction: `${current}\n\n${rule}` },
    };
}

// A Gemini client whose generateContent call retries temporary failures.
export function createGemini(apiKey: string) {
    const ai = new GoogleGenAI({ apiKey });
    return {
        generateContent: async (params: GenerateContentParameters) => {
            const prepared = await localize(params);
            return withRetry(() => ai.models.generateContent(prepared));
        },
    };
}

// Turns any Gemini failure into a message that is safe to show to a student.
export function geminiErrorResponse(err: unknown): Response {
    const status = errorStatus(err);
    const message = err instanceof Error ? err.message : "";
    console.error("Gemini error:", status ?? "no status", message.slice(0, 300));

    if (status === 429) {
        return Response.json(
            { error: "The AI is very busy right now. Please wait a minute and try again." },
            { status: 503 },
        );
    }
    if (status === 404) {
        return Response.json(
            { error: "The AI model isn't available right now. Please try again later." },
            { status: 502 },
        );
    }
    if (status === 401 || status === 403 || /API key|API_KEY_INVALID|PERMISSION_DENIED/i.test(message)) {
        return Response.json(
            { error: "The AI service isn't set up correctly right now. Please try again later." },
            { status: 502 },
        );
    }
    if (status === 400) {
        return Response.json(
            { error: "The AI couldn't process this request. Try shorter text or a different file." },
            { status: 502 },
        );
    }
    if ((status !== null && (status >= 500 || status === 408)) || (status === null && isNetworkError(err))) {
        return Response.json(
            { error: "The AI service is temporarily unavailable. Please try again in a moment." },
            { status: 503 },
        );
    }
    return Response.json({ error: "The AI request failed. Please try again." }, { status: 502 });
}

// Streams a reply as plain text. Retries apply only until the first words arrive.
export async function streamGeminiText(
    apiKey: string,
    params: GenerateContentParameters,
): Promise<Response> {
    const ai = new GoogleGenAI({ apiKey });

    try {
        const prepared = await localize(params);
        const { iterator, first } = await withRetry(async () => {
            const stream = await ai.models.generateContentStream(prepared);
            const iterator = stream[Symbol.asyncIterator]();
            for (; ;) {
                const next = await iterator.next();
                if (next.done) return { iterator, first: "" };
                const text = next.value.text;
                if (text) return { iterator, first: text };
            }
        });

        if (!first) {
            return Response.json(
                { error: "The assistant couldn't answer that. Please try rephrasing." },
                { status: 502 },
            );
        }

        const encoder = new TextEncoder();
        let cancelled = false;
        const body = new ReadableStream<Uint8Array>({
            async start(controller) {
                try {
                    controller.enqueue(encoder.encode(first));
                    while (!cancelled) {
                        const next = await iterator.next();
                        if (next.done) break;
                        const text = next.value.text;
                        if (text) controller.enqueue(encoder.encode(text));
                    }
                } catch (err) {
                    if (!cancelled) {
                        console.error("Stream error:", err instanceof Error ? err.message : err);
                    }
                } finally {
                    try {
                        controller.close();
                    } catch {
                        // Already closed because the browser stopped listening.
                    }
                }
            },
            cancel() {
                cancelled = true;
                void iterator.return?.(undefined);
            },
        });

        return new Response(body, {
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "no-store, no-transform",
            },
        });
    } catch (err) {
        return geminiErrorResponse(err);
    }
}