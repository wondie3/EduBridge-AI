"use client";

import { useCallback, useSyncExternalStore } from "react";
import { am } from "@/lib/i18n/am";
import { en, type MessageKey, type PluralKey } from "@/lib/i18n/en";

export type Locale = "en" | "am";
export type Vars = Record<string, string | number>;
export type TFunction = (key: MessageKey, vars?: Vars) => string;
export type TnFunction = (base: PluralKey, count: number, vars?: Vars) => string;

const KEY = "edubridge:locale";
const EVENT = "edubridge:locale-changed";

const isLocale = (v: unknown): v is Locale => v === "en" || v === "am";

function readLocale(): Locale {
    try {
        const value = window.localStorage.getItem(KEY);
        return isLocale(value) ? value : "en";
    } catch {
        return "en";
    }
}

export function setLocale(locale: Locale) {
    try {
        window.localStorage.setItem(KEY, locale);
    } catch {
        // Storage can be blocked; the language still changes for this visit.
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

// The server always builds the page in English; the browser switches to the saved language.
export function useLocale(): Locale {
    return useSyncExternalStore<Locale>(subscribe, readLocale, () => "en");
}

function fill(template: string, vars?: Vars): string {
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (_, name: string) =>
        name in vars ? String(vars[name]) : `{${name}}`,
    );
}

export function translate(locale: Locale, key: MessageKey, vars?: Vars): string {
    const table: Record<MessageKey, string> = locale === "am" ? am : en;
    return fill(table[key] ?? en[key], vars);
}

export function useT(): { t: TFunction; tn: TnFunction; locale: Locale } {
    const locale = useLocale();
    const t = useCallback<TFunction>((key, vars) => translate(locale, key, vars), [locale]);
    // For text with a singular and a plural form: "{n} flashcard" / "{n} flashcards".
    const tn = useCallback<TnFunction>(
        (base, count, vars) =>
            translate(locale, `${base}.${count === 1 ? "one" : "other"}` as MessageKey, {
                n: count,
                ...vars,
            }),
        [locale],
    );
    return { t, tn, locale };
}