"use client";

import { useSyncExternalStore } from "react";

const PREFIX = "edubridge:plan-done:";
const EVENT = "edubridge:plan-done-changed";
const EMPTY: string[] = [];
const cache = new Map<string, { raw: string | null; value: string[] }>();

function read(dateKey: string): string[] {
    if (!dateKey) return EMPTY;
    try {
        const raw = window.localStorage.getItem(PREFIX + dateKey);
        const cached = cache.get(dateKey);
        if (cached && cached.raw === raw) return cached.value;

        let value = EMPTY;
        if (raw) {
            const parsed: unknown = JSON.parse(raw);
            if (Array.isArray(parsed)) value = parsed.filter((v): v is string => typeof v === "string");
        }
        cache.set(dateKey, { raw, value });
        return value;
    } catch {
        return EMPTY;
    }
}

function subscribe(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(EVENT, onChange);
    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(EVENT, onChange);
    };
}

export function usePlanDone(dateKey: string): string[] {
    return useSyncExternalStore(subscribe, () => read(dateKey), () => EMPTY);
}

export function toggleDone(dateKey: string, taskId: string) {
    const current = read(dateKey);
    const next = current.includes(taskId)
        ? current.filter((id) => id !== taskId)
        : [...current, taskId];
    try {
        window.localStorage.setItem(PREFIX + dateKey, JSON.stringify(next.slice(-60)));
    } catch {
        // Storage can be blocked; the tick just won't be remembered.
    }
    window.dispatchEvent(new Event(EVENT));
}