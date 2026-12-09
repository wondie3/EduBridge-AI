import { createClient as createAdminClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/auth";

// Permanently deletes the signed-in student's account. Their saved data goes with it,
// because every table is set to delete along with the account.
export async function POST(request: Request) {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    if (!request.headers.get("content-type")?.includes("application/json")) {
        return Response.json({ error: "Invalid request." }, { status: 415 });
    }

    let confirm = "";
    try {
        const body: unknown = await request.json();
        if (typeof body === "object" && body !== null) {
            const value = (body as { confirm?: unknown }).confirm;
            if (typeof value === "string") confirm = value.trim();
        }
    } catch {
        return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    if (confirm !== "DELETE") {
        return Response.json({ error: "Please type DELETE to confirm." }, { status: 400 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    if (!url || !secretKey) {
        console.error("Account deletion: SUPABASE_SECRET_KEY or the Supabase URL is missing.");
        return Response.json(
            { error: "Account deletion isn't set up on this server yet." },
            { status: 500 },
        );
    }

    // The secret key bypasses security rules, so it is used only here, on the server.
    const admin = createAdminClient(url, secretKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const { error } = await admin.auth.admin.deleteUser(auth.userId);
    if (error) {
        console.error("Account deletion error:", error.message);
        return Response.json(
            { error: "We couldn't delete your account. Please try again in a moment." },
            { status: 500 },
        );
    }

    // Clear the sign-in cookies. The account is already gone, so a failure here is harmless.
    try {
        await auth.supabase.auth.signOut({ scope: "local" });
    } catch {
        // ignore
    }

    return Response.json({ ok: true });
}