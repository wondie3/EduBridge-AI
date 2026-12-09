"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createDeck } from "@/lib/flashcards-client";
import { notesToCards } from "@/lib/notes-to-cards";
import type { SmartNotes } from "@/lib/notes-types";

export default function NotesToFlashcards({ notes }: { notes: SmartNotes }) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const cards = notesToCards(notes);

    if (cards.length === 0) return null;

    async function make() {
        setBusy(true);
        setError("");
        try {
            const id = await createDeck(notes.title.trim() || "Flashcards", cards);
            router.push(`/flashcards/${id}`);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Couldn't make the deck.");
            setBusy(false);
        }
    }

    return (
        <>
            <button
                type="button"
                onClick={make}
                disabled={busy}
                title="Turns these notes into flashcards. No AI request is used."
                className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {busy ? "Making deck…" : `Make flashcards (${cards.length})`}
            </button>
            {error && (
                <p role="alert" className="w-full text-sm text-red-700">
                    {error}
                </p>
            )}
        </>
    );
}