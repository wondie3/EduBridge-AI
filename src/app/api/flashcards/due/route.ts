import { requireUser } from "@/lib/auth";
import { CARD_COLUMNS, toCard, type CardRow } from "@/lib/flashcards-server";

export async function GET(request: Request) {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const params = new URL(request.url).searchParams;
    const parsed = Date.parse(params.get("dueBefore") ?? "");
    const dueBefore = Number.isNaN(parsed) ? Date.now() : parsed;
    const limit = Math.min(40, Math.max(1, Number(params.get("limit")) || 20));

    const { data, error } = await auth.supabase
        .from("flashcards")
        .select(CARD_COLUMNS)
        .lte("due_at", new Date(dueBefore).toISOString())
        .order("due_at", { ascending: true })
        .limit(limit);

    if (error) {
        console.error("Due cards error:", error.message);
        return Response.json({ error: "Couldn't load your cards." }, { status: 500 });
    }
    return Response.json({ cards: ((data ?? []) as CardRow[]).map(toCard) });
}