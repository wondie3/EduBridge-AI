"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useQuizHistory } from "@/lib/history";
import { retryProfile, saveLearningProfile, useLearningProfile } from "@/lib/profile-store";
import {
    LANGUAGES,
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

const formatDate = (value: string) => {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

type Message = { type: "ok" | "error"; text: string };

function Editor({ saved }: { saved: LearningProfile }) {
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

    function addSubject() {
        const name = subjectInput.trim().slice(0, MAX_SUBJECT_CHARS);
        if (!name) return;
        if (draft.subjects.some((s) => s.toLowerCase() === name.toLowerCase())) {
            setSubjectInput("");
            return;
        }
        if (draft.subjects.length >= MAX_SUBJECTS) {
            setMessage({ type: "error", text: `You can add up to ${MAX_SUBJECTS} subjects.` });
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
            setMessage({ type: "error", text: `You can have up to ${MAX_GOALS} goals.` });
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
            setMessage({ type: "ok", text: "Saved." });
        } catch (e) {
            setMessage({
                type: "error",
                text: e instanceof Error ? e.message : "Couldn't save your profile.",
            });
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-8 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
            {/* Subjects */}
            <div>
                <h3 className="text-sm font-semibold text-slate-900">Subjects you&apos;re studying</h3>
                <p className="mt-1 text-xs text-slate-500">
                    Pick one when you create a quiz, and your progress is grouped by subject.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                    <label htmlFor="subject-input" className="sr-only">
                        Add a subject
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
                        placeholder="For example, Biology"
                        className={`${inputClass} min-w-0 flex-1`}
                    />
                    <button
                        type="button"
                        onClick={addSubject}
                        disabled={!subjectInput.trim()}
                        className={secondaryButton}
                    >
                        Add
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
                                                ? `${stats.quizzes} quiz${stats.quizzes === 1 ? "" : "zes"} · ${stats.mastery}% recent accuracy`
                                                : "No quizzes yet"}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        aria-label={`Remove ${subject}`}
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
                    Your weekly study target
                </label>
                <p className="mt-1 text-xs text-slate-500">A study day is any day you take a quiz.</p>
                <select
                    id="weekly-days"
                    value={draft.weeklyDays}
                    onChange={(e) => setDraft({ ...draft, weeklyDays: Number(e.target.value) })}
                    className={`${inputClass} mt-2 w-full max-w-xs`}
                >
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                        <option key={n} value={n}>
                            {n} day{n === 1 ? "" : "s"} a week
                        </option>
                    ))}
                </select>
            </div>

            {/* Language */}
            <div>
                <label htmlFor="ai-language" className="block text-sm font-semibold text-slate-900">
                    Language for AI answers
                </label>
                <p className="mt-1 text-xs text-slate-500">
                    Used by Smart Notes, the Tutor, AI Chat, quizzes and flashcards. Menus and buttons stay
                    in English for now.
                </p>
                <select
                    id="ai-language"
                    value={draft.language}
                    onChange={(e) => setDraft({ ...draft, language: e.target.value as Language })}
                    className={`${inputClass} mt-2 w-full max-w-xs`}
                >
                    {LANGUAGES.map((l) => (
                        <option key={l.value} value={l.value}>
                            {l.label}
                        </option>
                    ))}
                </select>
                <p className="mt-1 text-xs text-slate-500">
                    {LANGUAGES.find((l) => l.value === draft.language)?.hint}
                </p>
            </div>

            {/* Goals */}
            <div>
                <h3 className="text-sm font-semibold text-slate-900">Your goals</h3>
                <p className="mt-1 text-xs text-slate-500">
                    For example, &ldquo;Pass the Database Systems exam&rdquo;. Add a date to get reminders
                    on your dashboard.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                    <label htmlFor="goal-input" className="sr-only">
                        Add a goal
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
                        placeholder="Write a goal"
                        className={`${inputClass} min-w-0 flex-1`}
                    />
                    <label htmlFor="goal-date" className="sr-only">
                        Due date (optional)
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
                        Add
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
                                    aria-label={`Mark "${goal.text}" as done`}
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
                                        <p className="text-xs text-slate-500">Due {formatDate(goal.dueDate)}</p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    aria-label={`Remove goal ${goal.text}`}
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
                    {saving ? "Saving…" : "Save profile"}
                </button>
                {dirty && !saving && <p className="text-xs text-amber-800">You have unsaved changes.</p>}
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
    const { profile, ready, error } = useLearningProfile();

    return (
        <section aria-labelledby="learning-profile-heading">
            <h2 id="learning-profile-heading" className="mb-4 text-lg font-semibold text-slate-900">
                Your learning profile
            </h2>
            {!ready ? (
                <div className="h-64 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />
            ) : error ? (
                <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="font-semibold text-red-800">We couldn&apos;t load your profile</p>
                    <p className="mt-1 text-sm text-red-700">
                        It&apos;s not shown so you can&apos;t accidentally overwrite it. Check your
                        connection and try again.
                    </p>
                    <button
                        type="button"
                        onClick={() => retryProfile()}
                        className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        Try again
                    </button>
                </div>
            ) : (
                <Editor saved={profile} />
            )}
        </section>
    );
}