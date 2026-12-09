import { requireUser } from "@/lib/auth";
import { CARD_COLUMNS, toCard, type CardRow } from "@/lib/flashcards-server";
import { isUuid } from "@/lib/library";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
    const { id } = await params;
    if (!isUuid(id)) return Response.json({ error: "Deck not found." }, { status: 404 });

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { data: deck, error } = await auth.supabase
        .from("flashcard_decks")
        .select("id,title")
        .eq("id", id)
        .maybeSingle();
    if (error) {
        console.error("Deck read error:", error.message);
        return Response.json({ error: "Couldn't load this deck." }, { status: 500 });
    }
    if (!deck) return Response.json({ error: "Deck not found." }, { status: 404 });

    const { data: rows, error: cardsError } = await auth.supabase
        .from("flashcards")
        .select(CARD_COLUMNS)
        .eq("deck_id", id)
        .order("position", { ascending: true })
        .order("created_at", { ascending: true });
    if (cardsError) {
        console.error("Cards read error:", cardsError.message);
        return Response.json({ error: "Couldn't load this deck." }, { status: 500 });
    }

    return Response.json({
        deck: { id: deck.id, title: deck.title },
        cards: ((rows ?? []) as CardRow[]).map(toCard),
    });
}

export async function DELETE(_request: Request, { params }: Context) {
    const { id } = await params;
    if (!isUuid(id)) return Response.json({ error: "Deck not found." }, { status: 404 });

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { error } = await auth.supabase.from("flashcard_decks").delete().eq("id", id);
    if (error) {
        console.error("Deck delete error:", error.message);
        return Response.json({ error: "Couldn't delete this deck." }, { status: 500 });
    }
    return Response.json({ ok: true });
}