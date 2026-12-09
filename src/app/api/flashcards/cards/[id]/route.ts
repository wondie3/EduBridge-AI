import { requireUser } from "@/lib/auth";
import { CARD_COLUMNS, toCard, type CardRow } from "@/lib/flashcards-server";
import {
    MAX_BACK,
    MAX_FRONT,
    MAX_TOPIC,
    clip,
    parseCardState,
} from "@/lib/flashcards-types";
import { isUuid } from "@/lib/library";

type Context = { params: Promise<{ id: string }> };

// Edits a card's text, or saves the result of a review.
export async function PATCH(request: Request, { params }: Context) {
    const { id } = await params;
    if (!isUuid(id)) return Response.json({ error: "Card not found." }, { status: 404 });

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    let body: Record<string, unknown> = {};
    try {
        const parsed: unknown = await request.json();
        if (typeof parsed === "object" && parsed !== null) body = parsed as Record<string, unknown>;
    } catch {
        return Response.json({ error: "Invalid request." }, { status: 400 });
    }

    let update: Record<string, unknown>;
    if (body.state !== undefined) {
        const state = parseCardState(body.state, Date.now());
        if (!state) return Response.json({ error: "Invalid review." }, { status: 400 });
        update = {
            ease: state.ease,
            interval_days: state.intervalDays,
            reps: state.reps,
            lapses: state.lapses,
            due_at: state.dueAt,
            last_reviewed_at: state.lastReviewedAt,
        };
    } else {
        const front = clip(body.front, MAX_FRONT);
        const back = clip(body.back, MAX_BACK);
        if (!front || !back) {
            return Response.json({ error: "A card needs a question and an answer." }, { status: 400 });
        }
        update = { front, back, topic: clip(body.topic, MAX_TOPIC) };
    }

    const { data, error } = await auth.supabase
        .from("flashcards")
        .update(update)
        .eq("id", id)
        .select(CARD_COLUMNS)
        .maybeSingle();
    if (error) {
        console.error("Card update error:", error.message);
        return Response.json({ error: "Couldn't save this card." }, { status: 500 });
    }
    if (!data) return Response.json({ error: "Card not found." }, { status: 404 });

    return Response.json({ card: toCard(data as CardRow) });
}

export async function DELETE(_request: Request, { params }: Context) {
    const { id } = await params;
    if (!isUuid(id)) return Response.json({ error: "Card not found." }, { status: 404 });

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { error } = await auth.supabase.from("flashcards").delete().eq("id", id);
    if (error) {
        console.error("Card delete error:", error.message);
        return Response.json({ error: "Couldn't delete this card." }, { status: 500 });
    }
    return Response.json({ ok: true });
}