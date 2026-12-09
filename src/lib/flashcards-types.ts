export type CardState = {
    ease: number;
    intervalDays: number;
    reps: number;
    lapses: number;
    dueAt: string;
    lastReviewedAt: string | null;
};

export type Flashcard = CardState & {
    id: string;
    deckId: string;
    front: string;
    back: string;
    topic: string;
};

export type DeckSummary = {
    id: string;
    title: string;
    createdAt: string;
    total: number;
    due: number;
};

export type NewCard = { front: string; back: string; topic: string };

export const MAX_DECKS = 20;
export const MAX_CARDS_PER_DECK = 40;
export const MAX_TITLE = 120;
export const MAX_FRONT = 600;
export const MAX_BACK = 1200;
export const MAX_TOPIC = 80;
export const CARD_COUNTS = [10, 15, 20] as const;

const DAY_MS = 86_400_000;

export const clip = (value: unknown, max: number): string =>
    typeof value === "string" ? value.trim().slice(0, max) : "";

const isIntBetween = (v: unknown, min: number, max: number): v is number =>
    typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;

// Checks cards sent from the browser. Returns null if anything is invalid.
export function parseNewCards(value: unknown): NewCard[] | null {
    if (!Array.isArray(value) || value.length === 0 || value.length > MAX_CARDS_PER_DECK) {
        return null;
    }
    const cards: NewCard[] = [];
    for (const raw of value) {
        if (typeof raw !== "object" || raw === null) return null;
        const r = raw as Record<string, unknown>;
        const front = clip(r.front, MAX_FRONT);
        const back = clip(r.back, MAX_BACK);
        if (!front || !back) return null;
        cards.push({ front, back, topic: clip(r.topic, MAX_TOPIC) });
    }
    return cards;
}

// Checks a review result sent from the browser.
export function parseCardState(value: unknown, now: number): CardState | null {
    if (typeof value !== "object" || value === null) return null;
    const v = value as Record<string, unknown>;

    if (typeof v.ease !== "number" || !(v.ease >= 1.3 && v.ease <= 3.5)) return null;
    if (!isIntBetween(v.intervalDays, 0, 365)) return null;
    if (!isIntBetween(v.reps, 0, 10000) || !isIntBetween(v.lapses, 0, 10000)) return null;

    if (typeof v.dueAt !== "string") return null;
    const due = Date.parse(v.dueAt);
    if (Number.isNaN(due) || due < now - 2 * DAY_MS || due > now + 400 * DAY_MS) return null;

    let last: string | null = null;
    if (v.lastReviewedAt !== null && v.lastReviewedAt !== undefined) {
        if (typeof v.lastReviewedAt !== "string" || Number.isNaN(Date.parse(v.lastReviewedAt))) {
            return null;
        }
        last = new Date(v.lastReviewedAt).toISOString();
    }

    return {
        ease: v.ease,
        intervalDays: v.intervalDays,
        reps: v.reps,
        lapses: v.lapses,
        dueAt: new Date(due).toISOString(),
        lastReviewedAt: last,
    };
}
// A topic in one deck where some flashcards keep slipping. Used for "What to study next".
export type CardTopicStat = {
    deckId: string;
    topic: string;
    total: number;
    struggling: number;
    lapses: number;
};