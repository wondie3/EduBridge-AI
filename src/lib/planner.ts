import type { LibraryDoc } from "@/lib/files";
import type { LearningProfile } from "@/lib/learning-profile";
import { endOfDay } from "@/lib/srs";
import { practiceHref } from "@/lib/study-links";
import type { Recommendation } from "@/lib/study-next";

const DAY_MS = 86_400_000;
export const PLAN_DAYS = 7;
const MINUTES_PER_CARD = 0.5;
const PRACTICE_MINUTES = 15;
const QUIZ_MINUTES = 10;

export type TaskKind = "flashcards" | "practice" | "quiz" | "goal";

export type PlanTask = {
    id: string;
    kind: TaskKind;
    title: string;
    detail: string;
    minutes: number;
    href: string;
};

export type PlanDay = {
    index: number;
    start: number;
    label: string;
    isStudyDay: boolean;
    tasks: PlanTask[];
    minutes: number;
};

export type PlanInput = {
    today: number; // the start of today as a timestamp
    profile: LearningProfile;
    recommendations: Recommendation[];
    dueAts: string[];
    docs: LibraryDoc[];
};

// Spreads the study days across the week: 3 days becomes today, +2 days, +5 days.
export function studyDayIndices(count: number): number[] {
    const n = Math.min(PLAN_DAYS, Math.max(1, Math.round(count)));
    const days = new Set<number>();
    for (let i = 0; i < n; i++) days.add(Math.min(PLAN_DAYS - 1, Math.round((i * PLAN_DAYS) / n)));
    return Array.from(days).sort((a, b) => a - b);
}

function dayStart(today: number, offset: number): number {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return d.setHours(0, 0, 0, 0);
}

function labelFor(offset: number, start: number): string {
    if (offset === 0) return "Today";
    if (offset === 1) return "Tomorrow";
    return new Date(start).toLocaleDateString(undefined, {
        weekday: "long",
        month: "short",
        day: "numeric",
    });
}

const localDate = (value: string) => {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d).getTime();
};

export function buildPlan(input: PlanInput): PlanDay[] {
    const { today, profile, recommendations, dueAts, docs } = input;

    const starts = Array.from({ length: PLAN_DAYS }, (_, i) => dayStart(today, i));
    const studyDays = studyDayIndices(profile.weeklyDays);

    const days: PlanDay[] = starts.map((start, index) => ({
        index,
        start,
        label: labelFor(index, start),
        isStudyDay: studyDays.includes(index),
        tasks: [],
        minutes: 0,
    }));

    // Flashcards: each study day takes the cards that came due since the previous study day.
    const dueTimes = dueAts.map((t) => Date.parse(t)).filter((t) => !Number.isNaN(t));
    const dueBy = starts.map((start) => {
        const end = endOfDay(start);
        return dueTimes.filter((t) => t <= end).length;
    });
    const struggling = recommendations.find((r) => r.source === "cards");

    let counted = 0;
    let mentionedStruggling = false;
    for (const index of studyDays) {
        const count = dueBy[index] - counted;
        counted = dueBy[index];
        if (count <= 0) continue;

        const detail =
            struggling && !mentionedStruggling
                ? `Start with “${struggling.label}”, which you keep missing.`
                : "Cards you find hard come back sooner.";
        mentionedStruggling = true;

        days[index].tasks.push({
            id: "flashcards",
            kind: "flashcards",
            title: `Review ${count} flashcard${count === 1 ? "" : "s"}`,
            detail,
            minutes: Math.max(5, Math.ceil(count * MINUTES_PER_CARD)),
            href: "/flashcards",
        });
    }

    // Practice: the topics that need the most work, shared across the study days.
    const weak = recommendations.filter((r) => r.source === "quiz");
    const perDay = weak.length > studyDays.length ? 2 : 1;
    weak.slice(0, studyDays.length * perDay).forEach((rec, i) => {
        const index = studyDays[i % studyDays.length];
        days[index].tasks.push({
            id: `practice:${rec.key}`,
            kind: "practice",
            title: `Practice: ${rec.label}`,
            detail: rec.detail,
            minutes: PRACTICE_MINUTES,
            href: practiceHref(rec, docs),
        });
    });

    // A study day with nothing pending still gets something to do.
    for (const index of studyDays) {
        if (days[index].tasks.length === 0) {
            days[index].tasks.push({
                id: "quiz",
                kind: "quiz",
                title: "Take a short quiz",
                detail: "Pick something you studied recently and test yourself.",
                minutes: QUIZ_MINUTES,
                href: "/quiz",
            });
        }
    }

    // Goals: shown on their due date, and overdue goals on today.
    for (const goal of profile.goals) {
        if (goal.done || !goal.dueDate) continue;
        const offset = Math.round((localDate(goal.dueDate) - today) / DAY_MS);
        if (offset > PLAN_DAYS - 1) continue;

        days[Math.max(0, offset)].tasks.unshift({
            id: `goal:${goal.id}`,
            kind: "goal",
            title: offset < 0 ? `Overdue: ${goal.text}` : `Goal due: ${goal.text}`,
            detail:
                offset < 0
                    ? `This was due ${-offset} day${offset === -1 ? "" : "s"} ago. Mark it done in your profile, or move its date.`
                    : "Make sure you're ready for this.",
            minutes: 0,
            href: "/profile",
        });
    }

    for (const day of days) day.minutes = day.tasks.reduce((sum, t) => sum + t.minutes, 0);
    return days;
}