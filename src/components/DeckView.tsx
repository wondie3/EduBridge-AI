"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import StudySession from "@/components/StudySession";
import { deleteDeck, editCard, fetchDeck, removeCard } from "@/lib/flashcards-client";
import { MAX_BACK, MAX_FRONT, type Flashcard } from "@/lib/flashcards-types";
import { useT, type TFunction } from "@/lib/i18n";
import { isDue } from "@/lib/srs";
import { useToday } from "@/lib/use-today";

type State =
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "ready"; title: string; cards: Flashcard[] };

const DAY_MS = 86_400_000;

const inputClass =
    "w-full rounded-xl border border-slate-300 bg-surface p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

function nextReviewText(cards: Flashcard[], today: number | null, t: TFunction): string {
    if (today === null || cards.length === 0) return "";
    const next = Math.min(...cards.map((c) => Date.parse(c.dueAt)));
    const days = Math.max(1, Math.ceil((next - today) / DAY_MS));
    return days === 1 ? t("deck.nextTomorrow") : t("deck.nextDays", { n: days });
}

function CardItem({
    card,
    onChanged,
    onDeleted,
}: {
    card: Flashcard;
    onChanged: (card: Flashcard) => void;
    onDeleted: (id: string) => void;
}) {
    const { t } = useT();
    const [editing, setEditing] = useState(false);
    const [front, setFront] = useState(card.front);
    const [back, setBack] = useState(card.back);
    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function save() {
        setBusy(true);
        setError("");
        try {
            const updated = await editCard(card.id, { front, back, topic: card.topic });
            onChanged(updated);
            setEditing(false);
        } catch (e) {
            setError(e instanceof Error ? e.message : t("deck.saveCardFailed"));
        } finally {
            setBusy(false);
        }
    }

    async function remove() {
        setBusy(true);
        setError("");
        try {
            await removeCard(card.id);
            onDeleted(card.id);
        } catch (e) {
            setError(e instanceof Error ? e.message : t("deck.deleteCardFailed"));
            setBusy(false);
        }
    }

    if (editing) {
        return (
            <li className="space-y-3 px-4 py-4">
                <label className="block text-xs font-medium text-slate-600">
                    {t("deck.question")}
                    <textarea
                        value={front}
                        onChange={(e) => setFront(e.target.value)}
                        rows={2}
                        maxLength={MAX_FRONT}
                        className={`${inputClass} mt-1`}
                    />
                </label>
                <label className="block text-xs font-medium text-slate-600">
                    {t("deck.answer")}
                    <textarea
                        value={back}
                        onChange={(e) => setBack(e.target.value)}
                        rows={3}
                        maxLength={MAX_BACK}
                        className={`${inputClass} mt-1`}
                    />
                </label>
                {error && (
                    <p role="alert" className="text-sm text-red-700">
                        {error}
                    </p>
                )}
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={save}
                        disabled={busy || !front.trim() || !back.trim()}
                        className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {busy ? t("common.saving") : t("common.save")}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setEditing(false);
                            setFront(card.front);
                            setBack(card.back);
                        }}
                        className="rounded-xl border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                        {t("common.cancel")}
                    </button>
                </div>
            </li>
        );
    }

    return (
        <li className="flex items-start gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
                {card.topic && (
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {card.topic}
                    </span>
                )}
                <p className="mt-1 text-sm font-semibold text-slate-900">{card.front}</p>
                <p className="mt-1 text-sm text-slate-700">{card.back}</p>
                {error && (
                    <p role="alert" className="mt-1 text-sm text-red-700">
                        {error}
                    </p>
                )}
            </div>
            <div className="flex shrink-0 items-center gap-1">
                <button
                    type="button"
                    aria-label={t("deck.editCard", { front: card.front })}
                    onClick={() => setEditing(true)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                {confirming ? (
                    <button
                        type="button"
                        onClick={remove}
                        disabled={busy}
                        className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        {t("deck.deleteQ")}
                    </button>
                ) : (
                    <button
                        type="button"
                        aria-label={t("deck.deleteCard", { front: card.front })}
                        onClick={() => setConfirming(true)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                    >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
            </div>
        </li>
    );
}

export default function DeckView({ id }: { id: string }) {
    const router = useRouter();
    const { t, tn } = useT();
    const today = useToday();
    const [state, setState] = useState<State>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);
    const [session, setSession] = useState<{ cards: Flashcard[]; save: boolean } | null>(null);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    useEffect(() => {
        let cancelled = false;
        fetchDeck(id).then(
            (data) => {
                if (!cancelled) setState({ status: "ready", title: data.deck.title, cards: data.cards });
            },
            (err) => {
                if (!cancelled) {
                    setState({
                        status: "error",
                        message: err instanceof Error ? err.message : "",
                    });
                }
            },
        );
        return () => {
            cancelled = true;
        };
    }, [id, attempt]);

    async function handleDeleteDeck() {
        setDeleting(true);
        setDeleteError("");
        try {
            await deleteDeck(id);
            router.push("/flashcards");
        } catch (e) {
            setDeleteError(e instanceof Error ? e.message : t("deck.deleteFailed"));
            setDeleting(false);
        }
    }

    if (state.status === "loading") {
        return <div className="h-64 animate-pulse rounded-3xl bg-slate-100" aria-hidden="true" />;
    }

    if (state.status === "error") {
        return (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="font-semibold text-red-800">{state.message || t("deck.loadFailed")}</p>
                <div className="mt-4 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            setState({ status: "loading" });
                            setAttempt((a) => a + 1);
                        }}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {t("common.tryAgain")}
                    </button>
                    <Link
                        href="/flashcards"
                        className="rounded-xl border border-slate-300 bg-surface px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                        {t("deck.all")}
                    </Link>
                </div>
            </div>
        );
    }

    const { title, cards } = state;

    if (session) {
        return (
            <StudySession
                cards={session.cards}
                save={session.save}
                onExit={() => {
                    setSession(null);
                    setAttempt((a) => a + 1);
                }}
            />
        );
    }

    const due = today === null ? [] : cards.filter((c) => isDue(c, today));

    return (
        <div>
            <Link
                href="/flashcards"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-700 hover:underline"
            >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {t("deck.all")}
            </Link>

            <h1 className="mt-3 text-2xl font-bold text-slate-900">{title}</h1>
            <p className="mt-1 text-sm text-slate-600">
                {tn("cards.count", cards.length)}
                {due.length > 0
                    ? ` · ${t("deck.dueToday", { n: due.length })}`
                    : cards.length > 0
                        ? ` · ${nextReviewText(cards, today, t)}`
                        : ""}
            </p>

            {cards.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={() => setSession({ cards: due, save: true })}
                        disabled={due.length === 0}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {due.length > 0 ? t("deck.studyDue", { n: due.length }) : t("deck.nothingDue")}
                    </button>
                    <button
                        type="button"
                        onClick={() => setSession({ cards, save: false })}
                        className="rounded-xl border border-slate-300 bg-surface px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                    >
                        {t("deck.practiceAll")}
                    </button>
                </div>
            )}

            {cards.length === 0 ? (
                <p className="mt-6 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
                    {t("deck.noCards")}
                </p>
            ) : (
                <ul className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm">
                    {cards.map((card) => (
                        <CardItem
                            key={card.id}
                            card={card}
                            onChanged={(updated) =>
                                setState({
                                    status: "ready",
                                    title,
                                    cards: cards.map((c) => (c.id === updated.id ? updated : c)),
                                })
                            }
                            onDeleted={(cardId) =>
                                setState({ status: "ready", title, cards: cards.filter((c) => c.id !== cardId) })
                            }
                        />
                    ))}
                </ul>
            )}

            <div className="mt-8 border-t border-slate-200 pt-5">
                {confirmingDelete ? (
                    <div className="flex flex-wrap items-center gap-3">
                        <p className="text-sm text-slate-700">{t("deck.confirmDelete")}</p>
                        <button
                            type="button"
                            onClick={handleDeleteDeck}
                            disabled={deleting}
                            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                            {deleting ? t("deck.deleting") : t("deck.yesDelete")}
                        </button>
                        <button
                            type="button"
                            onClick={() => setConfirmingDelete(false)}
                            className="text-sm font-medium text-slate-600 hover:text-slate-900"
                        >
                            {t("common.cancel")}
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setConfirmingDelete(true)}
                        className="text-sm font-medium text-red-700 hover:underline"
                    >
                        {t("deck.delete")}
                    </button>
                )}
                {deleteError && (
                    <p role="alert" className="mt-2 text-sm text-red-700">
                        {deleteError}
                    </p>
                )}
            </div>
        </div>
    );
}