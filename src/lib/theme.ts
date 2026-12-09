"use client";

import { useSyncExternalStore } from "react";

export type ThemeChoice = "light" | "dark" | "system";

// "v2" resets older saved choices once, so everyone starts on Light.
const KEY = "edubridge:theme:v2";
const EVENT = "edubridge:theme-changed";

const isChoice = (v: unknown): v is ThemeChoice =>
    v === "light" || v === "dark" || v === "system";

export function readTheme(): ThemeChoice {
    try {
        const v = window.localStorage.getItem(KEY);
        return isChoice(v) ? v : "light";
    } catch {
        return "light";
    }
}

export function applyTheme(choice: ThemeChoice) {
    const dark =
        choice === "dark" ||
        (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function setTheme(choice: ThemeChoice) {
    try {
        window.localStorage.setItem(KEY, choice);
    } catch {
        // Storage can be blocked; the theme still applies for this visit.
    }
    applyTheme(choice);
    window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onMedia = () => {
        if (readTheme() === "system") applyTheme("system");
        onChange();
    };
    const onStorage = () => {
        applyTheme(readTheme());
        onChange();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(EVENT, onChange);
    media.addEventListener("change", onMedia);
    return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(EVENT, onChange);
        media.removeEventListener("change", onMedia);
    };
}

// null on the server, so nothing renders a wrong icon before the browser knows the theme.
export function useTheme(): ThemeChoice | null {
    return useSyncExternalStore<ThemeChoice | null>(subscribe, readTheme, () => null);
}

export function useIsDark(): boolean | null {
    return useSyncExternalStore<boolean | null>(
        subscribe,
        () => document.documentElement.classList.contains("dark"),
        () => null,
    );
}