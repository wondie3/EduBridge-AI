import { requireUser } from "@/lib/auth";
import type { CardTopicStat } from "@/lib/flashcards-types";

// A card is "struggling" once forgotten twice, or once its ease has dropped to this level.
const STRUGGLING_LAPSES = 2;
const STRUGGLING_EASE = 2.0;
const RECENT_DAYS = 8;

type Row = {
    deck_id: string;
    topic: string;
    ease: number;
    lapses: number;
    due_at: string;
    last_reviewed_at: string | null;
};

export async function GET() {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { data, error } = await auth.supabase
        .from("flashcards")
        .select("deck_id,topic,ease,lapses,due_at,last_reviewed_at");
    if (error) {
        console.error("Card stats error:", error.message);
        return Response.json({ error: "Couldn't load your flashcard progress." }, { status: 500 });
    }

    const since = Date.now() - RECENT_DAYS * 86_400_000;
    const byTopic = new Map<string, CardTopicStat>();
    const recentReviews: string[] = [];
    const dueAts: string[] = [];

    for (const row of (data ?? []) as Row[]) {
        dueAts.push(row.due_at);

        const topic = row.topic.trim();
        if (topic) {
            const key = `${row.deck_id}|${topic.toLowerCase()}`;
            const entry = byTopic.get(key) ?? {
                deckId: row.deck_id,
                topic,
                total: 0,
                struggling: 0,
                lapses: 0,
            };
            entry.total += 1;
            entry.lapses += row.lapses;
            if (row.lapses >= STRUGGLING_LAPSES || row.ease <= STRUGGLING_EASE) entry.struggling += 1;
            byTopic.set(key, entry);
        }
        if (row.last_reviewed_at && Date.parse(row.last_reviewed_at) >= since) {
            recentReviews.push(row.last_reviewed_at);
        }
    }

    return Response.json({
        topics: Array.from(byTopic.values()).filter((t) => t.struggling > 0),
        recentReviews,
        dueAts,
    });
}