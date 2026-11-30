import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Greeting from "@/components/Greeting";

export default async function WelcomeHeading() {
    await connection();

    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = (data?.claims ?? null) as Record<string, unknown> | null;
    const meta = (claims?.user_metadata ?? {}) as { full_name?: unknown; name?: unknown };

    const fullName =
        (typeof meta.full_name === "string" && meta.full_name) ||
        (typeof meta.name === "string" && meta.name) ||
        "";
    const firstName = fullName.trim().split(/\s+/)[0] ?? "";

    return <Greeting name={firstName} onDark />;
}