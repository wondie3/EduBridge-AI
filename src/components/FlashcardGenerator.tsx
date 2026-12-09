"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import MaterialSources from "@/components/MaterialSources";
import SlowHint from "@/components/SlowHint";
import { createDeck, generateCards } from "@/lib/flashcards-client";
import { CARD_COUNTS, MAX_TITLE, type NewCard } from "@/lib/flashcards-types";

type Draft = { title: string; cards: NewCard[]; notice?: string };

export default function FlashcardGenerator() {
    const router = useRouter();
    const [material, setMaterial] = useState("");
    const [count, setCount] = useState<number>(15);
    const [draft, setDraft] = useState<Draft | null>(null);
    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function handleGenerate() {
        setGenerating(true);
        setError("");
        setDraft(null);
        try {
            const data = await generateCards(material, count);
            setDraft({ title: data.title, cards: data.cards, notice: data.notice });
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setGenerating(false);
        }
    }

    async function handleSave() {
        if (!draft || draft.cards.length === 0) return;
        setSaving(true);
        setError("");
        try {
            const id = await createDeck(draft.title.trim() || "Flashcards", draft.cards);
            router.push(`/flashcards/${id}`);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Couldn't save your deck.");
            setSaving(false);
        }
    }

    return (
        <section aria-labelledby="create-deck-heading" className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                <h2 id="create-deck-heading" className="text-lg font-semibold text-slate-900">
                    Make a new deck
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                    Load your material, and EduBridge writes the cards. You can remove any you don&apos;t
                    want before saving.
                </p>

                <div className="mt-4">
                    <MaterialSources value={material} onLoad={setMaterial} />
                </div>
                <label htmlFor="flashcard-material" className="block text-sm font-medium text-slate-700">
                    Your study material
                </label>
                <textarea
                    id="flashcard-material"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    rows={8}
                    maxLength={40000}
                    placeholder="Paste lecture notes or a textbook section here…"
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-surface p-3 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <p className="mt-2 text-xs text-slate-500">{material.length} / 40000 characters</p>

                <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <label htmlFor="card-count" className="block text-sm font-medium text-slate-700">
                            Number of cards
                        </label>
                        <select
                            id="card-count"
                            value={count}
                            onChange={(e) => setCount(Number(e.target.value))}
                            className="mt-2 rounded-lg border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
                        >
                            {CARD_COUNTS.map((n) => (
                                <option key={n} value={n}>
                                    {n} cards
                                </option>
                            ))}
                        </select>
                    </div>
                    <button
                        type="button"
                        onClick={handleGenerate}
                        disabled={generating || material.trim().length < 40}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {generating ? "Making cards…" : "Make flashcards"}
                    </button>
                </div>
                <SlowHint active={generating} />
                {error && (
                    <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}
            </div>

            {draft && (
                <div className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                    <label htmlFor="deck-title" className="block text-sm font-medium text-slate-700">
                        Deck name
                    </label>
                    <input
                        id="deck-title"
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        maxLength={MAX_TITLE}
                        className="mt-2 w-full rounded-xl border border-slate-300 bg-surface p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />

                    {draft.notice && (
                        <p role="status" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                            {draft.notice}
                        </p>
                    )}

                    <p className="mt-4 text-sm text-slate-600">
                        {draft.cards.length} card{draft.cards.length === 1 ? "" : "s"} ready. Remove any you
                        don&apos;t want.
                    </p>
                    <ul className="mt-2 divide-y divide-slate-200 rounded-xl bg-slate-50">
                        {draft.cards.map((card, i) => (
                            <li key={i} className="flex items-start gap-3 px-4 py-3">
                                <div className="min-w-0 flex-1">
                                    {card.topic && (
                                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                                            {card.topic}
                                        </span>
                                    )}
                                    <p className="mt-1 text-sm font-semibold text-slate-900">{card.front}</p>
                                    <p className="mt-1 text-sm text-slate-700">{card.back}</p>
                                </div>
                                <button
                                    type="button"
                                    aria-label={`Remove card: ${card.front}`}
                                    onClick={() =>
                                        setDraft({ ...draft, cards: draft.cards.filter((_, index) => index !== i) })
                                    }
                                    className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                                >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-5 flex justify-end">
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving || draft.cards.length === 0}
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? "Saving…" : "Save deck"}
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}