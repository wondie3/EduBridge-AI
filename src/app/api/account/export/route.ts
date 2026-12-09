import { requireUser } from "@/lib/auth";

type CardRow = { deck_id: string };

// Everything saved to the signed-in student's account, as one downloadable file's worth of data.
export async function GET() {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;
    const db = auth.supabase;

    const [profile, attempts, notes, docs, decks, cards] = await Promise.all([
        db
            .from("learning_profiles")
            .select("subjects,goals,weekly_days,language,updated_at")
            .maybeSingle(),
        db
            .from("quiz_attempts")
            .select("id,title,score,total,topics,subject,attempted_at")
            .order("attempted_at", { ascending: true }),
        db
            .from("saved_notes")
            .select("id,title,mode,subject,content,created_at,updated_at")
            .order("created_at", { ascending: true }),
        db
            .from("documents")
            .select("id,title,file_name,mime_type,size_bytes,char_count,truncated,subject,content,created_at")
            .order("created_at", { ascending: true }),
        db.from("flashcard_decks").select("id,title,created_at").order("created_at", { ascending: true }),
        db
            .from("flashcards")
            .select("deck_id,front,back,topic,ease,interval_days,reps,lapses,due_at,last_reviewed_at,position")
            .order("position", { ascending: true }),
    ]);

    const failed = [profile, attempts, notes, docs, decks, cards].find((r) => r.error);
    if (failed?.error) {
        console.error("Data export error:", failed.error.message);
        return Response.json({ error: "Couldn't prepare your data. Please try again." }, { status: 500 });
    }

    const allCards = (cards.data ?? []) as CardRow[];
    return Response.json(
        {
            exportedAt: new Date().toISOString(),
            learningProfile: profile.data ?? null,
            quizHistory: attempts.data ?? [],
            savedNotes: notes.data ?? [],
            library: docs.data ?? [],
            flashcardDecks: ((decks.data ?? []) as { id: string }[]).map((deck) => ({
                ...deck,
                cards: allCards.filter((card) => card.deck_id === deck.id),
            })),
        },
        { headers: { "Cache-Control": "no-store" } },
    );
}