import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = (data?.claims ?? null) as Record<string, unknown> | null;
    const userId = typeof claims?.sub === "string" ? claims.sub : "";

    if (!userId) {
        return {
            ok: false as const,
            response: Response.json({ error: "Please sign in to use this feature." }, { status: 401 }),
        };
    }
    return { ok: true as const, supabase, userId };
}