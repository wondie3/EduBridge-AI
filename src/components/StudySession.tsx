"use client";

import { useEffect, useRef, useState } from "react";
import { refreshDecks, saveCardState } from "@/lib/flashcards-client";
import type { Flashcard } from "@/lib/flashcards-types";
import { useT, type TFunction, type TnFunction } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/en";
import { schedule, type Rating } from "@/lib/srs";
import { useToday } from "@/lib/use-today";

type Props = {
    cards: Flashcard[];
    save: boolean; // false for "Practice all": the schedule is not changed
    onExit: () => void;
};

const BUTTONS: { value: Rating; labelKey: MessageKey; key: string; style: string }[] = [
    { value: "again", labelKey: "rate.again", key: "1", style: "bg-rose-100 text-rose-800 hover:bg-rose-200" },
    { value: "hard", labelKey: "rate.hard", key: "2", style: "bg-amber-100 text-amber-800 hover:bg-amber-200" },
    { value: "good", labelKey: "rate.good", key: "3", style: "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" },
    { value: "easy", labelKey: "rate.easy", key: "4", style: "bg-sky-100 text-sky-800 hover:bg-sky-200" },
];

// How long until a card comes back, in words: "10 min", "3 days", "2 mo".
function intervalText(days: number, t: TFunction, tn: TnFunction): string {
    if (days < 1) return t("interval.min", { n: 10 });
    if (days < 30) return tn("interval.day", days);
    if (days < 365) return t("interval.month", { n: Math.round(days / 30) });
    return t("interval.year");
}

export default function StudySession({ cards, save, onExit }: Props) {
    const { t, tn } = useT();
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
                <h2 className="text-xl font-semibold text-slate-900">{t("study.complete")}</h2>
                <p className="mt-2 text-sm text-slate-600">
                    {tn("study.summary", total, { pct: recalled })}
                </p>
                <dl className="mx-auto mt-6 grid max-w-md grid-cols-4 gap-2 text-center">
                    {BUTTONS.map((b) => (
                        <div key={b.value} className={`rounded-xl px-2 py-3 ${b.style.split(" hover:")[0]}`}>
                            <dt className="text-xs font-semibold">{t(b.labelKey)}</dt>
                            <dd className="text-xl font-bold">{stats[b.value]}</dd>
                        </div>
                    ))}
                </dl>
                <p className="mt-4 text-xs text-slate-500">
                    {save ? t("study.saved") : t("study.practiceOnly")}
                </p>
                {saveError && (
                    <p role="alert" className="mt-3 text-sm text-red-700">
                        {t("study.someUnsaved")}
                    </p>
                )}
                <button
                    type="button"
                    onClick={onExit}
                    className="mt-6 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    {t("common.done")}
                </button>
            </section>
        );
    }

    const progress = Math.round(((total - queue.length) / total) * 100);

    return (
        <section aria-label={t("study.session")} className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-slate-600">
                    {tn("study.left", queue.length)}
                    {save ? "" : t("study.practiceTag")}
                </p>
                <button
                    type="button"
                    onClick={onExit}
                    className="text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    {t("study.end")}
                </button>
            </div>

            <div
                className="h-2 overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t("study.progress")}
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
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            {t("study.answerLabel")}
                        </p>
                        <p className="mt-2 whitespace-pre-wrap text-base text-slate-800">{current.back}</p>
                    </div>
                )}
            </div>

            {revealed ? (
                <div>
                    <p className="mb-2 text-center text-sm text-slate-600">{t("study.how")}</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {BUTTONS.map((b) => (
                            <button
                                key={b.value}
                                type="button"
                                onClick={() => rate(b.value)}
                                className={`rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${b.style}`}
                            >
                                {t(b.labelKey)}
                                <span className="block text-xs font-normal opacity-80">
                                    {b.value === "again"
                                        ? intervalText(0, t, tn)
                                        : today === null
                                            ? "…"
                                            : intervalText(schedule(current, b.value, today).intervalDays, t, tn)}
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
                    {t("study.show")}
                </button>
            )}

            <p className="hidden text-center text-xs text-slate-500 sm:block">{t("study.keys")}</p>
            {saveError && (
                <p role="alert" className="text-center text-sm text-red-700">
                    {t("study.lastUnsaved")}
                </p>
            )}
        </section>
    );
}