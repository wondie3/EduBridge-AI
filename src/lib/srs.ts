import type { CardState } from "@/lib/flashcards-types";

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;
const AGAIN_MINUTES = 10;

export type Rating = "again" | "hard" | "good" | "easy";

const startOfDay = (ms: number) => new Date(ms).setHours(0, 0, 0, 0);
export const endOfDay = (ms: number) => new Date(ms).setHours(23, 59, 59, 999);

// Due means: its review day is today or earlier. `today` is any moment of today.
export const isDue = (card: CardState, today: number) => Date.parse(card.dueAt) <= endOfDay(today);

// The new state of a card after the student rates it.
export function schedule(card: CardState, rating: Rating, now: number): CardState {
    let { ease, intervalDays, reps, lapses } = card;
    let dueMs: number;

    if (rating === "again") {
        if (reps > 0) lapses += 1;
        reps = 0;
        intervalDays = 0;
        ease = Math.max(1.3, ease - 0.2);
        dueMs = now + AGAIN_MINUTES * MINUTE_MS;
    } else {
        if (rating === "hard") {
            ease = Math.max(1.3, ease - 0.15);
            intervalDays = reps === 0 ? 1 : Math.max(1, Math.round(Math.max(intervalDays, 1) * 1.2));
        } else if (rating === "good") {
            intervalDays =
                reps === 0
                    ? 1
                    : reps === 1
                        ? 3
                        : Math.max(intervalDays + 1, Math.round(intervalDays * ease));
        } else {
            ease = Math.min(3.5, ease + 0.15);
            intervalDays =
                reps === 0
                    ? 3
                    : reps === 1
                        ? 7
                        : Math.max(intervalDays + 2, Math.round(intervalDays * ease * 1.3));
        }
        intervalDays = Math.min(365, intervalDays);
        reps += 1;
        // Reviews are due from the start of their day, so a card due "tomorrow" is ready in the morning.
        dueMs = startOfDay(now) + intervalDays * DAY_MS;
    }

    return {
        ease: Math.round(ease * 100) / 100,
        intervalDays,
        reps,
        lapses,
        dueAt: new Date(dueMs).toISOString(),
        lastReviewedAt: new Date(now).toISOString(),
    };
}

export function formatInterval(days: number): string {
    if (days < 1) return `${AGAIN_MINUTES} min`;
    if (days === 1) return "1 day";
    if (days < 30) return `${days} days`;
    if (days < 365) return `${Math.round(days / 30)} mo`;
    return "1 year";
}