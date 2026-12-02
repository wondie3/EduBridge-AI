"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Quiz } from "@/lib/quiz-types";

export type TopicResult = { correct: number; total: number };

export type QuizAttempt = {
    id: string;
    date: string; // ISO timestamp
    title: string;
    score: number;
    total: number;
    topics: Record<string, TopicResult>;
};

const KEY = "edubridge:quiz-history:v1";
const CHANGE_EVENT = "edubridge:history-changed";
const MAX_ATTEMPTS = 100;

const isRecord = (v: unknown): v is Record<string, unknown> =>
    typeof v === "object" && v !== null;

function isAttempt(v: unknown): v is QuizAttempt {
    if (!isRecord(v)) return false;
    if (
        typeof v.id !== "string" ||
        typeof v.date !== "string" ||
        typeof v.title !== "string" ||
        typeof v.score !== "number" ||
        typeof v.total !== "number" ||
        !isRecord(v.topics)
    ) {
        return false;
    }
    return Object.values(v.topics).every(
        (t) => isRecord(t) && typeof t.correct === "number" && typeof t.total === "number",
    );
}

function parseHistory(raw: string): QuizAttempt[] {
    if (!raw) return [];
    try {
        const data: unknown = JSON.parse(raw);
        return Array.isArray(data) ? data.filter(isAttempt) : [];
    } catch {
        return [];
    }
}

export function buildAttempt(quiz: Quiz, points: (number | null)[]): QuizAttempt {
    const topics: Record<string, TopicResult> = {};
    let score = 0;
    let total = 0;
    quiz.questions.forEach((q, i) => {
        const p = points[i];
        if (p === null || p === undefined) return; // not graded, so not counted
        const t = (topics[q.topic] ??= { correct: 0, total: 0 });
        t.total += 1;
        t.correct += p;
        score += p;
        total += 1;
    });
    return {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        title: quiz.title,
        score,
        total,
        topics,
    };
}

function readRaw(): string {
    try {
        return window.localStorage.getItem(KEY) ?? "";
    } catch {
        return "";
    }
}

export function saveAttempt(attempt: QuizAttempt) {
    try {
        const next = [...parseHistory(readRaw()), attempt].slice(-MAX_ATTEMPTS);
        window.localStorage.setItem(KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
        // Storage can be blocked or full; the quiz still works without history.
    }
}

export function clearHistory() {
    try {
        window.localStorage.removeItem(KEY);
        window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
        // ignore
    }
}

function subscribe(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(CHANGE_EVENT, onChange);
    };
}

// `ready` is false during server rendering, so the page never flashes wrong data.
export function useQuizHistory(): { attempts: QuizAttempt[]; ready: boolean } {
    const raw = useSyncExternalStore<string | null>(subscribe, readRaw, () => null);
    return useMemo(
        () => ({ attempts: raw ? parseHistory(raw) : [], ready: raw !== null }),
        [raw],
    );
}
export type HistorySummary = {
    quizzes: number;
    accuracy: number | null;
    focusTopic: string | null;
};

export function summarize(attempts: QuizAttempt[]): HistorySummary {
    const totalCorrect = attempts.reduce((s, a) => s + a.score, 0);
    const totalAnswered = attempts.reduce((s, a) => s + a.total, 0);

    const topics = new Map<string, { label: string; correct: number; total: number }>();
    for (const a of attempts) {
        for (const [label, r] of Object.entries(a.topics)) {
            const key = label.trim().toLowerCase();
            const cur = topics.get(key) ?? { label: label.trim(), correct: 0, total: 0 };
            cur.correct += r.correct;
            cur.total += r.total;
            topics.set(key, cur);
        }
    }

    let focusTopic: string | null = null;
    let lowest = 70;
    for (const t of topics.values()) {
        if (t.total < 2) continue;
        const pct = (t.correct / t.total) * 100;
        if (pct < lowest) {
            lowest = pct;
            focusTopic = t.label;
        }
    }

    return {
        quizzes: attempts.length,
        accuracy: totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : null,
        focusTopic,
    };
}