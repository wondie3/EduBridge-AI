"use client";

import { useState } from "react";
import type { Quiz } from "@/lib/quiz-types";
import { buildAttempt, saveAttempt } from "@/lib/history";
import { usePrefs } from "@/lib/prefs";
import MaterialSources from "@/components/MaterialSources";

const LETTERS = ["A", "B", "C", "D"];

export default function QuizGenerator() {
    const [material, setMaterial] = useState("");
    const prefs = usePrefs();
    const [countOverride, setCountOverride] = useState<number | null>(null);
    const count = countOverride ?? prefs?.quizCount ?? 5;
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleGenerate() {
        setLoading(true);
        setError("");
        setQuiz(null);
        setAnswers({});
        setSubmitted(false);
        try {
            const res = await fetch("/api/quiz", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ material, count }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
            setQuiz(data.quiz);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    function resetQuiz() {
        setQuiz(null);
        setAnswers({});
        setSubmitted(false);
    }
    function handleSubmit() {
        if (!quiz) return;
        setSubmitted(true);
        saveAttempt(buildAttempt(quiz, answers));
    }

    const total = quiz?.questions.length ?? 0;
    const answeredCount = Object.keys(answers).length;
    const score = quiz
        ? quiz.questions.filter((q, i) => answers[i] === q.correctIndex).length
        : 0;

    // Per-topic breakdown (this is the data Learning Insights will use later).
    const topics: Record<string, { correct: number; total: number }> = {};
    if (quiz && submitted) {
        quiz.questions.forEach((q, i) => {
            const t = (topics[q.topic] ??= { correct: 0, total: 0 });
            t.total += 1;
            if (answers[i] === q.correctIndex) t.correct += 1;
        });
    }

    return (
        <div className="space-y-8">
            {!quiz && (
                <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                    <MaterialSources value={material} onLoad={setMaterial} />
                    <label htmlFor="material" className="block text-sm font-medium text-slate-700">
                        Paste your study material
                    </label>
                    <textarea
                        id="material"
                        value={material}
                        onChange={(e) => setCountOverride(Number(e.target.value))}
                        rows={10}
                        maxLength={40000}
                        placeholder="Paste the notes or textbook section you want to be quizzed on…"
                        className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <label htmlFor="count" className="text-sm text-slate-700">
                                Questions
                            </label>
                            <select
                                id="count"
                                value={count}
                                onChange={(e) => setCountOverride(Number(e.target.value))}
                                className="rounded-lg border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
                            >
                                <option value={5}>5</option>
                                <option value={8}>8</option>
                                <option value={10}>10</option>
                            </select>
                            <span className="text-xs text-slate-500">{material.length} / 40000</span>
                        </div>
                        <button
                            onClick={handleGenerate}
                            disabled={loading || material.trim().length < 40}
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Building quiz…" : "Create quiz"}
                        </button>
                    </div>
                    {error && (
                        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}
                </section>
            )}

            {quiz && (
                <section className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-2xl font-semibold text-slate-900">{quiz.title}</h2>
                        <button
                            onClick={resetQuiz}
                            className="rounded-xl border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                            New quiz
                        </button>
                    </div>

                    {submitted && (
                        <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 p-6 text-white shadow-sm" aria-live="polite">
                            <p className="text-sm text-white/85">Your score</p>
                            <p className="mt-1 text-4xl font-bold">
                                {score} / {total}
                            </p>
                            <p className="mt-1 text-sm text-white/85">
                                {total > 0 ? Math.round((score / total) * 100) : 0}% correct
                            </p>
                            <div className="mt-5 space-y-2">
                                {Object.entries(topics).map(([topic, t]) => {
                                    const pct = Math.round((t.correct / t.total) * 100);
                                    const fill =
                                        pct === 100
                                            ? "bg-emerald-300"
                                            : pct >= 50
                                                ? "bg-amber-300"
                                                : "bg-rose-300";
                                    return (
                                        <div key={topic}>
                                            <div className="flex justify-between text-xs">
                                                <span>{topic}</span>
                                                <span>
                                                    {t.correct}/{t.total} · {pct}%
                                                </span>
                                            </div>
                                            <div
                                                role="progressbar"
                                                aria-valuenow={pct}
                                                aria-valuemin={0}
                                                aria-valuemax={100}
                                                aria-label={`${topic}: ${pct}% correct`}
                                                className="mt-1 h-2.5 rounded-full bg-indigo-950/40"
                                            >
                                                <div
                                                    className={`h-2.5 rounded-full ${fill}`}
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {quiz.questions.map((q, qi) => {
                        const chosen = answers[qi];
                        return (
                            <fieldset
                                key={qi}
                                className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm"
                            >
                                <legend className="px-1 text-xs font-medium text-indigo-700">
                                    Question {qi + 1} of {total} · {q.topic}
                                </legend>
                                <p className="font-medium text-slate-900">{q.question}</p>

                                <div className="mt-4 space-y-2">
                                    {q.options.map((opt, oi) => {
                                        const isCorrect = oi === q.correctIndex;
                                        const isChosen = chosen === oi;
                                        let style = "border-slate-200 hover:bg-slate-50";
                                        if (submitted && isCorrect) style = "border-green-500 bg-green-50";
                                        else if (submitted && isChosen) style = "border-red-400 bg-red-50";
                                        else if (isChosen) style = "border-indigo-500 bg-indigo-50";

                                        return (
                                            <label
                                                key={oi}
                                                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm text-slate-800 ${style} ${submitted ? "cursor-default" : ""
                                                    }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name={`q-${qi}`}
                                                    checked={isChosen}
                                                    disabled={submitted}
                                                    onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                                                    className="mt-1"
                                                />
                                                <span>
                                                    <span className="font-semibold">{LETTERS[oi]}.</span> {opt}
                                                    {submitted && isCorrect && (
                                                        <span className="ml-2 text-xs font-medium text-green-700">
                                                            Correct answer
                                                        </span>
                                                    )}
                                                    {submitted && isChosen && !isCorrect && (
                                                        <span className="ml-2 text-xs font-medium text-red-700">
                                                            Your answer
                                                        </span>
                                                    )}
                                                    {submitted && !isCorrect && q.optionNotes[oi] && (
                                                        <span
                                                            className={`mt-1 block text-xs ${isChosen ? "text-red-700" : "text-slate-500"
                                                                }`}
                                                        >
                                                            Why not: {q.optionNotes[oi]}
                                                        </span>
                                                    )}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>

                                {submitted && (
                                    <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                                        <span className="font-medium">Why: </span>
                                        {q.explanation}
                                    </p>
                                )}
                            </fieldset>
                        );
                    })}

                    {!submitted && (
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">
                                {answeredCount} of {total} answered
                            </p>
                            <button
                                onClick={handleSubmit}
                                disabled={answeredCount < total}
                                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Submit answers
                            </button>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}