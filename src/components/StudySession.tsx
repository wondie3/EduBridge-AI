"use client";

import { useEffect, useRef, useState } from "react";
import { refreshDecks, saveCardState } from "@/lib/flashcards-client";
import type { Flashcard } from "@/lib/flashcards-types";
import { formatInterval, schedule, type Rating } from "@/lib/srs";
import { useToday } from "@/lib/use-today";

type Props = {
    cards: Flashcard[];
    save: boolean; // false for "Practice all": the schedule is not changed
    onExit: () => void;
};

const BUTTONS: { value: Rating; label: string; key: string; style: string }[] = [
    { value: "again", label: "Again", key: "1", style: "bg-rose-100 text-rose-800 hover:bg-rose-200" },
    { value: "hard", label: "Hard", key: "2", style: "bg-amber-100 text-amber-800 hover:bg-amber-200" },
    { value: "good", label: "Good", key: "3", style: "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" },
    { value: "easy", label: "Easy", key: "4", style: "bg-sky-100 text-sky-800 hover:bg-sky-200" },
];

export default function StudySession({ cards, save, onExit }: Props) {
    const today = useToday();
    const [total] = useState(cards.length);
    const [queue, setQueue] = useState<Flashcard[]>(cards);
    const [revealed, setRevealed] = useState(false);
    const [stats, setStats] = useState<Record<Rating, number>>({
        again: 0,
        hard: 0,
        good: 0,
        easy: 0,
    });
    const [saveError, setSaveError] = useState(false);
    const handlerRef = useRef<(event: KeyboardEvent) => void>(() => { });

    const current = queue[0];

    function rate(rating: Rating) {
        if (!current) return;
        const next = schedule(current, rating, Date.now());
        const isLast = queue.length === 1 && rating !== "again";

        setStats((s) => ({ ...s, [rating]: s[rating] + 1 }));
        if (save) {
            saveCardState(current.id, next).then(
                () => {
                    if (isLast) void refreshDecks();
                },
                () => setSaveError(true),
            );
        }
        setQueue((q) => (rating === "again" ? [...q.slice(1), { ...q[0], ...next }] : q.slice(1)));
        setRevealed(false);
    }

    // Keyboard: Space or Enter shows the answer, then 1 to 4 rate it.
    useEffect(() => {
        handlerRef.current = (event) => {
            if (event.metaKey || event.ctrlKey || event.altKey || !current) return;
            if (!revealed && (event.key === " " || event.key === "Enter")) {
                event.preventDefault();
                setRevealed(true);
                return;
            }
            if (revealed) {
                const button = BUTTONS.find((b) => b.key === event.key);
                if (button) {
                    event.preventDefault();
                    rate(button.value);
                }
            }
        };
    });

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => handlerRef.current(event);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    // ---- Finished ----
    if (!current) {
        const reviews = stats.again + stats.hard + stats.good + stats.easy;
        const recalled = reviews > 0 ? Math.round(((stats.good + stats.easy) / reviews) * 100) : 0;
        return (
            <section className="rounded-3xl border border-slate-200 bg-surface p-6 text-center shadow-sm sm:p-10">
                <h2 className="text-xl font-semibold text-slate-900">Session complete</h2>
                <p className="mt-2 text-sm text-slate-600">
                    You went through {total} card{total === 1 ? "" : "s"} and remembered {recalled}% of your
                    answers without much trouble.
                </p>
                <dl className="mx-auto mt-6 grid max-w-md grid-cols-4 gap-2 text-center">
                    {BUTTONS.map((b) => (
                        <div key={b.value} className={`rounded-xl px-2 py-3 ${b.style.split(" hover:")[0]}`}>
                            <dt className="text-xs font-semibold">{b.label}</dt>
                            <dd className="text-xl font-bold">{stats[b.value]}</dd>
                        </div>
                    ))}
                </dl>
                <p className="mt-4 text-xs text-slate-500">
                    {save
                        ? "Your next reviews are scheduled. Cards you found hard come back sooner."
                        : "This was practice only, so your review schedule was not changed."}
                </p>
                {saveError && (
                    <p role="alert" className="mt-3 text-sm text-red-700">
                        Some answers couldn&apos;t be saved, so those cards may come back sooner.
                    </p>
                )}
                <button
                    type="button"
                    onClick={onExit}
                    className="mt-6 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    Done
                </button>
            </section>
        );
    }

    const progress = Math.round(((total - queue.length) / total) * 100);

    return (
        <section aria-label="Study session" className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-slate-600">
                    {queue.length} card{queue.length === 1 ? "" : "s"} left{save ? "" : " · practice only"}
                </p>
                <button
                    type="button"
                    onClick={onExit}
                    className="text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    End session
                </button>
            </div>

            <div
                className="h-2 overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Session progress"
            >
                <div
                    className="h-full rounded-full bg-indigo-600 transition-[width] duration-300"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="min-h-[14rem] rounded-3xl border border-slate-200 bg-surface p-6 text-center shadow-sm sm:p-10">
                {current.topic && (
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {current.topic}
                    </span>
                )}
                <p className="mt-4 whitespace-pre-wrap text-xl font-semibold text-slate-900">
                    {current.front}
                </p>
                {revealed && (
                    <div className="mt-6 border-t border-slate-200 pt-6" aria-live="polite">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Answer</p>
                        <p className="mt-2 whitespace-pre-wrap text-base text-slate-800">{current.back}</p>
                    </div>
                )}
            </div>

            {revealed ? (
                <div>
                    <p className="mb-2 text-center text-sm text-slate-600">How well did you know it?</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {BUTTONS.map((b) => (
                            <button
                                key={b.value}
                                type="button"
                                onClick={() => rate(b.value)}
                                className={`rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${b.style}`}
                            >
                                {b.label}
                                <span className="block text-xs font-normal opacity-80">
                                    {b.value === "again"
                                        ? formatInterval(0)
                                        : today === null
                                            ? "…"
                                            : formatInterval(schedule(current, b.value, today).intervalDays)}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                >
                    Show answer
                </button>
            )}

            <p className="hidden text-center text-xs text-slate-500 sm:block">
                Keyboard: Space shows the answer, then 1 Again, 2 Hard, 3 Good, 4 Easy.
            </p>
            {saveError && (
                <p role="alert" className="text-center text-sm text-red-700">
                    Your last answer couldn&apos;t be saved. Check your connection.
                </p>
            )}
        </section>
    );
}