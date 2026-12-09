import type { Flashcard } from "@/lib/flashcards-types";

export const CARD_COLUMNS =
    "id,deck_id,front,back,topic,ease,interval_days,reps,lapses,due_at,last_reviewed_at";

export type CardRow = {
    id: string;
    deck_id: string;
    front: string;
    back: string;
    topic: string;
    ease: number;
    interval_days: number;
    reps: number;
    lapses: number;
    due_at: string;
    last_reviewed_at: string | null;
};

export function toCard(row: CardRow): Flashcard {
    return {
        id: row.id,
        deckId: row.deck_id,
        front: row.front,
        back: row.back,
        topic: row.topic,
        ease: row.ease,
        intervalDays: row.interval_days,
        reps: row.reps,
        lapses: row.lapses,
        dueAt: row.due_at,
        lastReviewedAt: row.last_reviewed_at,
    };
}