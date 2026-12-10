import { createClient } from "@supabase/supabase-js";

// Called once a day by Vercel Cron. A small database read counts as activity, which keeps the
// free Supabase project from being paused. Anyone without the secret gets a 401.
export async function GET(request: Request) {
    const cronSecret = process.env.CRON_SECRET;
    if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
        return new Response("Unauthorized", { status: 401 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    if (!url || !secretKey) {
        console.error("Keep-alive: the Supabase URL or SUPABASE_SECRET_KEY is missing.");
        return Response.json({ ok: false }, { status: 500 });
    }

    const db = createClient(url, secretKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const { error } = await db.from("learning_profiles").select("user_id").limit(1);
    if (error) {
        console.error("Keep-alive query failed:", error.message);
        return Response.json({ ok: false }, { status: 500 });
    }

    return Response.json({ ok: true });
}