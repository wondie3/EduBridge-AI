import { requireUser } from "@/lib/auth";
import {
    MAX_DECKS,
    MAX_TITLE,
    clip,
    parseNewCards,
} from "@/lib/flashcards-types";

export async function GET(request: Request) {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const parsed = Date.parse(new URL(request.url).searchParams.get("dueBefore") ?? "");
    const dueBefore = Number.isNaN(parsed) ? Date.now() : parsed;

    const [decksResult, cardsResult] = await Promise.all([
        auth.supabase
            .from("flashcard_decks")
            .select("id,title,created_at")
            .order("created_at", { ascending: false }),
        auth.supabase.from("flashcards").select("deck_id,due_at"),
    ]);

    if (decksResult.error || cardsResult.error) {
        console.error(
            "Decks read error:",
            decksResult.error?.message ?? cardsResult.error?.message,
        );
        return Response.json({ error: "Couldn't load your decks." }, { status: 500 });
    }

    const counts = new Map<string, { total: number; due: number }>();
    for (const row of (cardsResult.data ?? []) as { deck_id: string; due_at: string }[]) {
        const entry = counts.get(row.deck_id) ?? { total: 0, due: 0 };
        entry.total += 1;
        if (Date.parse(row.due_at) <= dueBefore) entry.due += 1;
        counts.set(row.deck_id, entry);
    }

    const decks = ((decksResult.data ?? []) as { id: string; title: string; created_at: string }[]).map(
        (d) => ({
            id: d.id,
            title: d.title,
            createdAt: d.created_at,
            total: counts.get(d.id)?.total ?? 0,
            due: counts.get(d.id)?.due ?? 0,
        }),
    );
    return Response.json({ decks });
}

export async function POST(request: Request) {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    let body: Record<string, unknown> = {};
    try {
        const parsed: unknown = await request.json();
        if (typeof parsed === "object" && parsed !== null) body = parsed as Record<string, unknown>;
    } catch {
        return Response.json({ error: "Invalid request." }, { status: 400 });
    }

    const title = clip(body.title, MAX_TITLE) || "Flashcards";
    const cards = parseNewCards(body.cards);
    if (!cards) {
        return Response.json({ error: "These cards aren't valid." }, { status: 400 });
    }

    const { count, error: countError } = await auth.supabase
        .from("flashcard_decks")
        .select("id", { count: "exact", head: true });
    if (countError) {
        console.error("Deck count error:", countError.message);
        return Response.json({ error: "Couldn't save your deck." }, { status: 500 });
    }
    if ((count ?? 0) >= MAX_DECKS) {
        return Response.json(
            { error: `You can keep up to ${MAX_DECKS} decks. Delete one to add another.` },
            { status: 400 },
        );
    }

    const { data: deck, error: deckError } = await auth.supabase
        .from("flashcard_decks")
        .insert({ title })
        .select("id")
        .single();
    if (deckError || !deck) {
        console.error("Deck insert error:", deckError?.message);
        return Response.json({ error: "Couldn't save your deck." }, { status: 500 });
    }

    const { error: cardsError } = await auth.supabase.from("flashcards").insert(
        cards.map((card, position) => ({
            deck_id: deck.id,
            position,
            front: card.front,
            back: card.back,
            topic: card.topic,
        })),
    );
    if (cardsError) {
        console.error("Cards insert error:", cardsError.message);
        await auth.supabase.from("flashcard_decks").delete().eq("id", deck.id);
        return Response.json({ error: "Couldn't save your deck." }, { status: 500 });
    }

    return Response.json({ id: deck.id });
}