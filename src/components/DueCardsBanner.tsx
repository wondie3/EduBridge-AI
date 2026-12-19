"use client";

import Link from "next/link";
import { Layers } from "lucide-react";
import { useDecks } from "@/lib/flashcards-client";
import { useT } from "@/lib/i18n";

// Shown on the dashboard only when some flashcards are due.
export default function DueCardsBanner() {
    const { t, tn } = useT();
    const { decks, ready } = useDecks();
    const due = decks.reduce((sum, d) => sum + d.due, 0);
    if (!ready || due === 0) return null;

    return (
        <Link
            href="/flashcards"
            className="flex items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 transition-colors hover:bg-indigo-100"
        >
            <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-indigo-600 shadow-sm">
                    <Layers className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                    <span className="block text-sm font-semibold text-indigo-900">{tn("due.title", due)}</span>
                    <span className="block text-xs text-slate-600">{t("due.sub")}</span>
                </span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-indigo-700">{t("due.cta")}</span>
        </Link>
    );
}