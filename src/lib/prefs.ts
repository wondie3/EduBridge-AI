"use client";

import { useMemo, useSyncExternalStore } from "react";

export type TutorStyle = "concise" | "standard" | "detailed";
export type TutorLevel = "beginner" | "intermediate" | "advanced";
export type TutorTeaching = "explain" | "socratic" | "examples" | "exam";

export type Prefs = {
    quizCount: 5 | 8 | 10;
    tutorStyle: TutorStyle;
    tutorLevel: TutorLevel;
    tutorTeaching: TutorTeaching;
};

export const DEFAULT_PREFS: Prefs = {
    quizCount: 5,
    tutorStyle: "standard",
    tutorLevel: "intermediate",
    tutorTeaching: "explain",
};

const KEY = "edubridge:prefs:v1";
const EVENT = "edubridge:prefs-changed";

function parse(raw: string): Prefs {
    if (!raw) return DEFAULT_PREFS;
    try {
        const data: unknown = JSON.parse(raw);
        if (typeof data !== "object" || data === null) return DEFAULT_PREFS;
        const d = data as Record<string, unknown>;
        const quizCount = d.quizCount === 8 || d.quizCount === 10 ? d.quizCount : 5;
        const tutorStyle =
            d.tutorStyle === "concise" || d.tutorStyle === "detailed" ? d.tutorStyle : "standard";
        const tutorLevel =
            d.tutorLevel === "beginner" || d.tutorLevel === "advanced" ? d.tutorLevel : "intermediate";
        const tutorTeaching =
            d.tutorTeaching === "socratic" || d.tutorTeaching === "examples" || d.tutorTeaching === "exam"
                ? d.tutorTeaching
                : "explain";
        return { quizCount, tutorStyle, tutorLevel, tutorTeaching };
    } catch {
        return DEFAULT_PREFS;
    }
}

function readRaw(): string {
    try {
        return window.localStorage.getItem(KEY) ?? "";
    } catch {
        return "";
    }
}

export function savePrefs(next: Prefs) {
    try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
        // Storage can be blocked; preferences just won't persist.
    }
    window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(EVENT, onChange);
    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(EVENT, onChange);
    };
}

// null on the server, so pages never flash the wrong setting.
export function usePrefs(): Prefs | null {
    const raw = useSyncExternalStore<string | null>(subscribe, readRaw, () => null);
    return useMemo(() => (raw === null ? null : parse(raw)), [raw]);
}