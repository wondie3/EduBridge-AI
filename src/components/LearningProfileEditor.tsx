"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useQuizHistory } from "@/lib/history";
import { useT } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/en";
import { retryProfile, saveLearningProfile, useLearningProfile } from "@/lib/profile-store";
import {
    MAX_GOAL_CHARS,
    MAX_GOALS,
    MAX_SUBJECT_CHARS,
    MAX_SUBJECTS,
    type Language,
    type LearningProfile,
} from "@/lib/learning-profile";
import { subjectSummary } from "@/lib/study-next";
import { useToday } from "@/lib/use-today";

const inputClass =
    "rounded-xl border border-slate-300 bg-surface p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";
const secondaryButton =
    "rounded-xl border border-slate-300 bg-surface px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";

const LANGUAGE_TEXT: Record<Language, { label: MessageKey; hint: MessageKey }> = {
    auto: { label: "profile.lang.auto", hint: "profile.lang.auto.hint" },
    en: { label: "profile.lang.en", hint: "profile.lang.en.hint" },
    am: { label: "profile.lang.am", hint: "profile.lang.am.hint" },
};
const LANGUAGE_ORDER: Language[] = ["auto", "en", "am"];

type Message = { type: "ok" | "error"; text: string };

function Editor({ saved }: { saved: LearningProfile }) {
    const { t, tn, locale } = useT();
    const { attempts } = useQuizHistory();
    const today = useToday();
    const [draft, setDraft] = useState<LearningProfile>(saved);
    const [subjectInput, setSubjectInput] = useState("");
    const [goalText, setGoalText] = useState("");
    const [goalDate, setGoalDate] = useState("");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<Message | null>(null);

    const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
    const summary = today === null ? null : subjectSummary(attempts, today);

    const formatDate = (value: string) => {
        const [y, m, d] = value.split("-").map(Number);
        return new Date(y, m - 1, d).toLocaleDateString(locale === "am" ? "am-ET" : undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    function addSubject() {
        const name = subjectInput.trim().slice(0, MAX_SUBJECT_CHARS);
        if (!name) return;
        if (draft.subjects.some((s) => s.toLowerCase() === name.toLowerCase())) {
            setSubjectInput("");
            return;
        }
        if (draft.subjects.length >= MAX_SUBJECTS) {
            setMessage({ type: "error", text: t("profile.subjectsMax", { max: MAX_SUBJECTS }) });
            return;
        }
        setDraft({ ...draft, subjects: [...draft.subjects, name] });
        setSubjectInput("");
        setMessage(null);
    }

    function addGoal() {
        const text = goalText.trim().slice(0, MAX_GOAL_CHARS);
        if (!text) return;
        if (draft.goals.length >= MAX_GOALS) {
            setMessage({ type: "error", text: t("profile.goalsMax", { max: MAX_GOALS }) });
            return;
        }
        setDraft({
            ...draft,
            goals: [
                ...draft.goals,
                { id: crypto.randomUUID(), text, dueDate: goalDate || null, done: false },
            ],
        });
        setGoalText("");
        setGoalDate("");
        setMessage(null);
    }

    async function handleSave() {
        setSaving(true);
        setMessage(null);
        try {
            const result = await saveLearningProfile(draft);
            setDraft(result);
            setMessage({ type: "ok", text: t("profile.saved") });
        } catch (e) {
            setMessage({
                type: "error",
                text: e instanceof Error ? e.message : t("profile.saveFailed"),
            });
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-8 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
            {/* Subjects */}
            <div>
                <h3 className="text-sm font-semibold text-slate-900">{t("profile.subjects")}</h3>
                <p className="mt-1 text-xs text-slate-500">{t("profile.subjectsHint")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                    <label htmlFor="subject-input" className="sr-only">
                        {t("profile.addSubject")}
                    </label>
                    <input
                        id="subject-input"
                        value={subjectInput}
                        onChange={(e) => setSubjectInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                addSubject();
                            }
                        }}
                        maxLength={MAX_SUBJECT_CHARS}
                        placeholder={t("profile.subjectPlaceholder")}
                        className={`${inputClass} min-w-0 flex-1`}
                    />
                    <button
                        type="button"
                        onClick={addSubject}
                        disabled={!subjectInput.trim()}
                        className={secondaryButton}
                    >
                        {t("profile.add")}
                    </button>
                </div>

                {draft.subjects.length > 0 && (
                    <ul className="mt-3 space-y-2">
                        {draft.subjects.map((subject) => {
                            const stats = summary?.get(subject.toLowerCase());
                            return (
                                <li
                                    key={subject}
                                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-2.5"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-slate-900">{subject}</p>
                                        <p className="text-xs text-slate-500">
                                            {stats
                                                ? tn("profile.quizCount", stats.quizzes, { mastery: stats.mastery })
                                                : t("profile.noQuizzes")}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        aria-label={t("profile.removeSubject", { name: subject })}
                                        onClick={() =>
                                            setDraft({ ...draft, subjects: draft.subjects.filter((s) => s !== subject) })
                                        }
                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                                    >
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            {/* Weekly target */}
            <div>
                <label htmlFor="weekly-days" className="block text-sm font-semibold text-slate-900">
                    {t("profile.weekly")}
                </label>
                <p className="mt-1 text-xs text-slate-500">{t("profile.weeklyHint")}</p>
                <select
                    id="weekly-days"
                    value={draft.weeklyDays}
                    onChange={(e) => setDraft({ ...draft, weeklyDays: Number(e.target.value) })}
                    className={`${inputClass} mt-2 w-full max-w-xs`}
                >
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                        <option key={n} value={n}>
                            {tn("profile.daysAWeek", n)}
                        </option>
                    ))}
                </select>
            </div>

            {/* Language */}
            <div>
                <label htmlFor="ai-language" className="block text-sm font-semibold text-slate-900">
                    {t("profile.language")}
                </label>
                <p className="mt-1 text-xs text-slate-500">{t("profile.languageHint")}</p>
                <select
                    id="ai-language"
                    value={draft.language}
                    onChange={(e) => setDraft({ ...draft, language: e.target.value as Language })}
                    className={`${inputClass} mt-2 w-full max-w-xs`}
                >
                    {LANGUAGE_ORDER.map((value) => (
                        <option key={value} value={value}>
                            {t(LANGUAGE_TEXT[value].label)}
                        </option>
                    ))}
                </select>
                <p className="mt-1 text-xs text-slate-500">{t(LANGUAGE_TEXT[draft.language].hint)}</p>
            </div>

            {/* Goals */}
            <div>
                <h3 className="text-sm font-semibold text-slate-900">{t("profile.goals")}</h3>
                <p className="mt-1 text-xs text-slate-500">{t("profile.goalsHint")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                    <label htmlFor="goal-input" className="sr-only">
                        {t("profile.addGoal")}
                    </label>
                    <input
                        id="goal-input"
                        value={goalText}
                        onChange={(e) => setGoalText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                addGoal();
                            }
                        }}
                        maxLength={MAX_GOAL_CHARS}
                        placeholder={t("profile.goalPlaceholder")}
                        className={`${inputClass} min-w-0 flex-1`}
                    />
                    <label htmlFor="goal-date" className="sr-only">
                        {t("profile.dueDate")}
                    </label>
                    <input
                        id="goal-date"
                        type="date"
                        value={goalDate}
                        onChange={(e) => setGoalDate(e.target.value)}
                        className={inputClass}
                    />
                    <button
                        type="button"
                        onClick={addGoal}
                        disabled={!goalText.trim()}
                        className={secondaryButton}
                    >
                        {t("profile.add")}
                    </button>
                </div>

                {draft.goals.length > 0 && (
                    <ul className="mt-3 space-y-2">
                        {draft.goals.map((goal) => (
                            <li
                                key={goal.id}
                                className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-2.5"
                            >
                                <input
                                    type="checkbox"
                                    checked={goal.done}
                                    aria-label={t("profile.markDone", { text: goal.text })}
                                    onChange={() =>
                                        setDraft({
                                            ...draft,
                                            goals: draft.goals.map((g) =>
                                                g.id === goal.id ? { ...g, done: !g.done } : g,
                                            ),
                                        })
                                    }
                                    className="mt-1 h-4 w-4"
                                />
                                <div className="min-w-0 flex-1">
                                    <p
                                        className={`text-sm font-medium ${goal.done ? "text-slate-500 line-through" : "text-slate-900"
                                            }`}
                                    >
                                        {goal.text}
                                    </p>
                                    {goal.dueDate && (
                                        <p className="text-xs text-slate-500">
                                            {t("profile.due", { date: formatDate(goal.dueDate) })}
                                        </p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    aria-label={t("profile.removeGoal", { text: goal.text })}
                                    onClick={() =>
                                        setDraft({ ...draft, goals: draft.goals.filter((g) => g.id !== goal.id) })
                                    }
                                    className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                                >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving || !dirty}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? t("common.saving") : t("profile.save")}
                </button>
                {dirty && !saving && <p className="text-xs text-amber-800">{t("profile.unsaved")}</p>}
                {message && (
                    <p
                        role={message.type === "error" ? "alert" : "status"}
                        className={`text-sm ${message.type === "error" ? "text-red-700" : "text-emerald-800"}`}
                    >
                        {message.text}
                    </p>
                )}
            </div>
        </div>
    );
}

export default function LearningProfileEditor() {
    const { t } = useT();
    const { profile, ready, error } = useLearningProfile();

    return (
        <section aria-labelledby="learning-profile-heading">
            <h2 id="learning-profile-heading" className="mb-4 text-lg font-semibold text-slate-900">
                {t("profile.title")}
            </h2>
            {!ready ? (
                <div className="h-64 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />
            ) : error ? (
                <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="font-semibold text-red-800">{t("profile.loadFailed")}</p>
                    <p className="mt-1 text-sm text-red-700">{t("profile.loadFailedHint")}</p>
                    <button
                        type="button"
                        onClick={() => retryProfile()}
                        className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {t("common.tryAgain")}
                    </button>
                </div>
            ) : (
                <Editor saved={profile} />
            )}
        </section>
    );
}