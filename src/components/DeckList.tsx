"use client";

import { useState } from "react";
import Link from "next/link";
import StudySession from "@/components/StudySession";
import { fetchDueCards, refreshDecks, useDecks } from "@/lib/flashcards-client";
import type { Flashcard } from "@/lib/flashcards-types";
import { useT } from "@/lib/i18n";

export default function DeckList() {
    const { t, tn } = useT();
    const { decks, ready, error } = useDecks();
    const [session, setSession] = useState<Flashcard[] | null>(null);
    const [loadingDue, setLoadingDue] = useState(false);
    const [dueError, setDueError] = useState("");

    const totalDue = decks.reduce((sum, d) => sum + d.due, 0);

    async function studyDue() {
        setLoadingDue(true);
        setDueError("");
        try {
            const { cards } = await fetchDueCards();
            if (cards.length === 0) setDueError(t("cards.list.nothingDue"));
            else setSession(cards);
        } catch (e) {
            setDueError(e instanceof Error ? e.message : t("cards.list.loadCardsFailed"));
        } finally {
            setLoadingDue(false);
        }
    }

    if (session) {
        return (
            <StudySession
                cards={session}
                save
                onExit={() => {
                    setSession(null);
                    void refreshDecks();
                }}
            />
        );
    }

    if (!ready) {
        return <div className="h-40 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />;
    }

    if (error && decks.length === 0) {
        return (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="font-semibold text-red-800">{t("cards.list.loadFailed")}</p>
                <button
                    type="button"
                    onClick={() => void refreshDecks()}
                    className="mt-3 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    {t("common.tryAgain")}
                </button>
            </div>
        );
    }

    return (
        <section aria-labelledby="decks-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="decks-heading" className="text-lg font-semibold text-slate-900">
                    {t("cards.list.title")}
                </h2>
                {totalDue > 0 && (
                    <button
                        type="button"
                        onClick={studyDue}
                        disabled={loadingDue}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {loadingDue ? t("cards.list.loading") : tn("cards.list.studyDue", totalDue)}
                    </button>
                )}
            </div>
            {dueError && (
                <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {dueError}
                </p>
            )}

            {decks.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
                    {t("cards.list.empty")}
                </p>
            ) : (
                <ul className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm">
                    {decks.map((deck) => (
                        <li key={deck.id}>
                            <Link
                                href={`/flashcards/${deck.id}`}
                                className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-slate-50"
                            >
                                <span className="min-w-0">
                                    <span className="block truncate font-semibold text-slate-900">{deck.title}</span>
                                    <span className="block text-xs text-slate-500">
                                        {tn("cards.count", deck.total)}
                                    </span>
                                </span>
                                <span
                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${deck.due > 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                                        }`}
                                >
                                    {deck.due > 0 ? t("cards.due", { n: deck.due }) : t("cards.upToDate")}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}