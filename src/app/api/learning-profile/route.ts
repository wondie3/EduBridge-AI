import { requireUser } from "@/lib/auth";
import { DEFAULT_PROFILE, parseProfile } from "@/lib/learning-profile";

export async function GET() {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { data, error } = await auth.supabase
        .from("learning_profiles")
        .select("subjects,goals,weekly_days,language")
        .maybeSingle();

    if (error) {
        console.error("Learning profile read error:", error.message);
        return Response.json({ error: "Couldn't load your profile." }, { status: 500 });
    }
    if (!data) return Response.json({ profile: DEFAULT_PROFILE });

    const profile =
        parseProfile({
            subjects: data.subjects,
            goals: data.goals,
            weeklyDays: data.weekly_days,
            language: data.language,
        }) ?? DEFAULT_PROFILE;
    return Response.json({ profile });
}

export async function PUT(request: Request) {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Invalid request." }, { status: 400 });
    }

    const profile = parseProfile(
        typeof body === "object" && body !== null ? (body as { profile?: unknown }).profile : null,
    );
    if (!profile) {
        return Response.json({ error: "Some of your profile details aren't valid." }, { status: 400 });
    }

    const { error } = await auth.supabase.from("learning_profiles").upsert(
        {
            user_id: auth.userId,
            subjects: profile.subjects,
            goals: profile.goals,
            weekly_days: profile.weeklyDays,
            language: profile.language,
            updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
    );

    if (error) {
        console.error("Learning profile save error:", error.message);
        return Response.json({ error: "Couldn't save your profile." }, { status: 500 });
    }
    return Response.json({ profile });
}