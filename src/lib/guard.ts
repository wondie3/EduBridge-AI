import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { createClient } from "@/lib/supabase/server";
import { CHAT_MESSAGES_PER_HOUR, REQUESTS_PER_HOUR, UPLOADS_PER_HOUR } from "@/lib/limits";

type Kind = "ai" | "upload" | "chat";

const CONFIG: Record<Kind, { max: number; prefix: string; noun: string }> = {
    ai: { max: REQUESTS_PER_HOUR, prefix: "edubridge:ai", noun: "AI requests" },
    upload: { max: UPLOADS_PER_HOUR, prefix: "edubridge:upload", noun: "file uploads" },
    chat: { max: CHAT_MESSAGES_PER_HOUR, prefix: "edubridge:chat", noun: "chat messages" },
};

const limiters: Partial<Record<Kind, Ratelimit>> = {};

function getLimiter(kind: Kind) {
    const existing = limiters[kind];
    if (existing) return existing;
    const created = new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.slidingWindow(CONFIG[kind].max, "1 h"),
        prefix: CONFIG[kind].prefix,
    });
    limiters[kind] = created;
    return created;
}

type GuardResult = { ok: true; userId: string } | { ok: false; response: Response };

const fail = (
    message: string,
    status: number,
    headers?: Record<string, string>,
): GuardResult => ({
    ok: false,
    response: Response.json({ error: message }, { status, headers }),
});

export async function guardRequest(kind: Kind): Promise<GuardResult> {
    // 1. Who is asking? The proxy already blocks signed-out traffic; this is a second lock.
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = (data?.claims ?? null) as Record<string, unknown> | null;
    const userId = typeof claims?.sub === "string" ? claims.sub : "";

    if (!userId) return fail("Please sign in to use this feature.", 401);

    // 2. Fail closed if the limiter isn't configured.
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
        console.error("Rate limiter is not configured: missing Upstash environment variables.");
        return fail("This feature is temporarily unavailable. Please try again later.", 503);
    }

    // 3. Count this request against the student's hourly allowance.
    try {
        const { success, limit, remaining, reset } = await getLimiter(kind).limit(userId);
        const rateHeaders = {
            "X-RateLimit-Limit": String(limit),
            "X-RateLimit-Remaining": String(remaining),
        };

        if (!success) {
            const seconds = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
            const minutes = Math.max(1, Math.ceil(seconds / 60));
            return fail(
                `You've reached the limit of ${limit} ${CONFIG[kind].noun} per hour. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
                429,
                { ...rateHeaders, "Retry-After": String(seconds) },
            );
        }
    } catch (err) {
        console.error("Rate limiter error:", err instanceof Error ? err.message : err);
        return fail("This feature is temporarily unavailable. Please try again later.", 503);
    }

    return { ok: true, userId };
}

// Used by the Notes, Tutor and Quiz routes.
export const guardAiRequest = () => guardRequest("ai");