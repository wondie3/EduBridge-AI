"use client";

import { useSyncExternalStore } from "react";
import type { Quiz } from "@/lib/quiz-types";

export type TopicResult = { correct: number; total: number };

export type QuizAttempt = {
    id: string;
    date: string; // ISO timestamp
    title: string;
    score: number;
    total: number;
    topics: Record<string, TopicResult>;
    subject?: string;
};

type Snapshot = { attempts: QuizAttempt[]; ready: boolean };

// Results saved in this browser before history moved to accounts.
const LEGACY_KEY = "edubridge:quiz-history:v1";
const LEGACY_EVENT = "edubridge:legacy-history-changed";
// Results that could not be saved yet (for example, no connection).
const PENDING_KEY = "edubridge:quiz-history:pending";
const MAX_LOCAL = 200;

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

function readList(key: string): QuizAttempt[] {
    try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return [];
        const data: unknown = JSON.parse(raw);
        return Array.isArray(data) ? data.filter(isAttempt) : [];
    } catch {
        return [];
    }
}

function writeList(key: string, list: QuizAttempt[]) {
    try {
        if (list.length === 0) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, JSON.stringify(list));
    } catch {
        // Storage can be blocked or full; nothing else to do.
    }
}

// Points are 1, 0.5 or 0 for each question, and null when a question was not graded.
export function buildAttempt(
    quiz: Quiz,
    points: (number | null)[],
    subject?: string,
): QuizAttempt {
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
        ...(subject ? { subject } : {}),
    };
}

/* ---------- Cloud history ---------- */

const SERVER_SNAPSHOT: Snapshot = { attempts: [], ready: false };
let snapshot: Snapshot = SERVER_SNAPSHOT;
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function publish(next: Snapshot) {
    snapshot = next;
    listeners.forEach((listener) => listener());
}

async function fetchAttempts(): Promise<QuizAttempt[]> {
    const res = await fetch("/api/history");
    if (!res.ok) throw new Error("Couldn't load history.");
    const data = (await res.json()) as { attempts: QuizAttempt[] };
    return data.attempts.filter(isAttempt);
}

async function postAttempts(list: QuizAttempt[]): Promise<void> {
    const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attempts: list }),
    });
    if (!res.ok) throw new Error("Couldn't save results.");
}

async function flushPending() {
    const pending = readList(PENDING_KEY);
    if (pending.length === 0) return;
    try {
        await postAttempts(pending.slice(-100));
        writeList(PENDING_KEY, []);
        publish({ attempts: await fetchAttempts(), ready: true });
    } catch {
        // Still offline or signed out; they stay queued for next time.
    }
}

function ensureLoaded() {
    if (loadPromise) return;
    loadPromise = (async () => {
        try {
            publish({ attempts: await fetchAttempts(), ready: true });
            await flushPending();
        } catch (err) {
            console.error("History load failed:", err instanceof Error ? err.message : err);
            publish({ attempts: [], ready: true });
            loadPromise = null; // try again the next time a page asks for history
        }
    })();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    ensureLoaded();
    return () => {
        listeners.delete(listener);
    };
}

export function useQuizHistory(): Snapshot {
    return useSyncExternalStore(subscribe, () => snapshot, () => SERVER_SNAPSHOT);
}

export function saveAttempt(attempt: QuizAttempt) {
    // Show it right away if history is already on screen.
    if (snapshot.ready) {
        publish({ attempts: [...snapshot.attempts, attempt].slice(-MAX_LOCAL), ready: true });
    }
    postAttempts([attempt]).catch(() => {
        writeList(PENDING_KEY, [...readList(PENDING_KEY), attempt]);
    });
}

export async function clearHistory(): Promise<void> {
    const res = await fetch("/api/history", { method: "DELETE" });
    if (!res.ok) throw new Error("Couldn't clear your history.");
    writeList(PENDING_KEY, []);
    publish({ attempts: [], ready: true });
}

// Call when someone signs out, so the next person on this browser never sees their history.
export function resetHistoryCache() {
    loadPromise = null;
    publish(SERVER_SNAPSHOT);
}

/* ---------- History saved on this device before accounts ---------- */

function subscribeLegacy(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(LEGACY_EVENT, onChange);
    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(LEGACY_EVENT, onChange);
    };
}

export function useLegacyHistoryCount(): number | null {
    return useSyncExternalStore<number | null>(
        subscribeLegacy,
        () => readList(LEGACY_KEY).length,
        () => null,
    );
}

export async function importLegacyHistory(): Promise<void> {
    const legacy = readList(LEGACY_KEY).slice(-100);
    if (legacy.length === 0) return;
    await postAttempts(legacy);
    writeList(LEGACY_KEY, []);
    window.dispatchEvent(new Event(LEGACY_EVENT));
    publish({ attempts: await fetchAttempts(), ready: true });
}

export function discardLegacyHistory() {
    writeList(LEGACY_KEY, []);
    window.dispatchEvent(new Event(LEGACY_EVENT));
}

/* ---------- Summary used by the dashboard ---------- */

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