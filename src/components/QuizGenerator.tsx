"use client";

import { useEffect, useRef, useState } from "react";
import MaterialSources from "@/components/MaterialSources";
import FocusFromUrl from "@/components/FocusFromUrl";
import { useLearningProfile } from "@/lib/profile-store";
import SlowHint from "@/components/SlowHint";
import MistakeExplainer from "@/components/MistakeExplainer";
import { usePrefs } from "@/lib/prefs";
import { buildAttempt, saveAttempt, type QuizAttempt } from "@/lib/history";
import {
    QUESTION_TYPES,
    SECONDS_PER_QUESTION,
    type DifficultyChoice,
    type McqQuestion,
    type Quiz,
    type QuizQuestion,
    type QuestionType,
    type TrueFalseQuestion,
} from "@/lib/quiz-types";

const LETTERS = ["A", "B", "C", "D"];

type Answer = number | string;
type Phase = "setup" | "taking" | "grading" | "done";

type Results = {
    attempt: QuizAttempt;
    points: (number | null)[];
    feedback: Record<number, string>;
    gradingNote: string;
};

type GradeItem = {
    question: string;
    modelAnswer: string;
    keyPoints: string[];
    studentAnswer: string;
};

// Ignores capitals, punctuation and "the / a / an", and keeps Latin, Cyrillic and Ethiopic letters.
function normalizeAnswer(value: string): string {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9\u00c0-\u024f\u0400-\u04ff\u1200-\u135f\u1369-\u137c\s]/g, " ")
        .replace(/\b(the|a|an)\b/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function isAnswered(answer: Answer | undefined): boolean {
    return typeof answer === "number" || (typeof answer === "string" && answer.trim().length > 0);
}

// Points for question types that can be checked on the spot. Short answers return null (graded later).
function objectivePoints(q: QuizQuestion, answer: Answer | undefined): number | null {
    switch (q.type) {
        case "mcq":
        case "truefalse":
            return answer === q.correctIndex ? 1 : 0;
        case "fillblank":
            return typeof answer === "string" &&
                q.acceptedAnswers.some((accepted) => normalizeAnswer(accepted) === normalizeAnswer(answer))
                ? 1
                : 0;
        case "short":
            return null;
    }
}

const formatPoints = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

const formatTime = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const totalSeconds = (quiz: Quiz) =>
    quiz.questions.reduce((sum, q) => sum + SECONDS_PER_QUESTION[q.type], 0);

const typeLabel = (type: QuestionType) =>
    QUESTION_TYPES.find((t) => t.value === type)?.label ?? type;

// How the student's answer and the correct answer read in plain words.
function describeAnswer(q: QuizQuestion, answer: Answer | undefined): string {
    if (answer === undefined || (typeof answer === "string" && !answer.trim())) {
        return "(no answer)";
    }
    if (q.type === "mcq") return typeof answer === "number" ? (q.options[answer] ?? "(no answer)") : "(no answer)";
    if (q.type === "truefalse") return answer === 0 ? "True" : answer === 1 ? "False" : "(no answer)";
    return String(answer);
}

function describeCorrect(q: QuizQuestion): string {
    switch (q.type) {
        case "mcq":
            return q.options[q.correctIndex];
        case "truefalse":
            return q.correctIndex === 0 ? "True" : "False";
        case "fillblank":
            return q.acceptedAnswers.join(" / ");
        case "short":
            return q.modelAnswer;
    }
}

async function gradeShortAnswers(
    items: GradeItem[],
): Promise<{ verdict: "correct" | "partial" | "incorrect"; feedback: string }[]> {
    const res = await fetch("/api/quiz/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(typeof data?.error === "string" ? data.error : "Grading failed.");
    }
    return data.results;
}

function ResultChip({ points }: { points: number | null | undefined }) {
    if (points === undefined) return null;
    const [label, style] =
        points === null
            ? ["Not graded", "bg-slate-100 text-slate-700"]
            : points === 1
                ? ["Correct", "bg-emerald-100 text-emerald-800"]
                : points === 0.5
                    ? ["Partly correct", "bg-amber-100 text-amber-800"]
                    : ["Incorrect", "bg-red-100 text-red-800"];
    return (
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style}`}>{label}</span>
    );
}

const chip = "rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700";

export default function QuizGenerator() {
    const prefs = usePrefs();
    const [material, setMaterial] = useState("");
    const [countOverride, setCountOverride] = useState<number | null>(null);
    const count = countOverride ?? prefs?.quizCount ?? 5;
    const [types, setTypes] = useState<QuestionType[]>(["mcq"]);
    const [difficulty, setDifficulty] = useState<DifficultyChoice>("mixed");
    const [focus, setFocus] = useState("");
    const [timed, setTimed] = useState(false);
    const { profile } = useLearningProfile();
    const [subject, setSubject] = useState("");
    const activeSubject = profile.subjects.includes(subject) ? subject : "";

    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [answers, setAnswers] = useState<Record<number, Answer>>({});
    const [phase, setPhase] = useState<Phase>("setup");
    const [results, setResults] = useState<Results | null>(null);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [loading, setLoading] = useState(false);
    const [deadline, setDeadline] = useState<number | null>(null);
    const [remaining, setRemaining] = useState(0);
    const submittingRef = useRef(false);
    const submitRef = useRef<() => void>(() => { });

    // Always point at the newest handleSubmit, so the timer submits the latest answers.
    useEffect(() => {
        submitRef.current = () => {
            void handleSubmit();
        };
    });

    // Countdown for timed quizzes. At zero the quiz is submitted automatically.
    useEffect(() => {
        if (phase !== "taking" || deadline === null) return;
        const tick = () => {
            const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            setRemaining(left);
            if (left === 0) submitRef.current();
        };
        const id = window.setInterval(tick, 1000);
        return () => window.clearInterval(id);
    }, [phase, deadline]);

    function toggleType(type: QuestionType) {
        setTypes((prev) =>
            prev.includes(type) ? (prev.length > 1 ? prev.filter((t) => t !== type) : prev) : [...prev, type],
        );
    }

    async function generate(focusOverride?: string) {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/quiz", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    material,
                    count,
                    types,
                    difficulty,
                    focus: focusOverride ?? focus,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? "Something went wrong.");

            const next: Quiz = data.quiz;
            setNotice(typeof data.notice === "string" ? data.notice : "");
            setQuiz(next);
            setAnswers({});
            setResults(null);
            submittingRef.current = false;
            if (timed) {
                const seconds = totalSeconds(next);
                setDeadline(Date.now() + seconds * 1000);
                setRemaining(seconds);
            } else {
                setDeadline(null);
            }
            setPhase("taking");
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    function resetToSetup() {
        setQuiz(null);
        setAnswers({});
        setResults(null);
        setDeadline(null);
        setError("");
        submittingRef.current = false;
        setPhase("setup");
    }

    async function handleSubmit() {
        if (!quiz || phase !== "taking" || submittingRef.current) return;
        submittingRef.current = true;
        setPhase("grading");
        setError("");

        const points: (number | null)[] = quiz.questions.map((q, i) => objectivePoints(q, answers[i]));
        const feedback: Record<number, string> = {};
        let gradingNote = "";

        // Written answers: unanswered ones score 0 without using the AI. The rest are graded together.
        const toGrade: number[] = [];
        const items: GradeItem[] = [];
        quiz.questions.forEach((q, i) => {
            if (q.type !== "short") return;
            if (isAnswered(answers[i])) {
                toGrade.push(i);
                items.push({
                    question: q.question,
                    modelAnswer: q.modelAnswer,
                    keyPoints: q.keyPoints,
                    studentAnswer: String(answers[i]),
                });
            } else {
                points[i] = 0;
            }
        });

        if (items.length > 0) {
            try {
                const graded = await gradeShortAnswers(items);
                graded.forEach((g, k) => {
                    const i = toGrade[k];
                    points[i] = g.verdict === "correct" ? 1 : g.verdict === "partial" ? 0.5 : 0;
                    feedback[i] = g.feedback;
                });
            } catch (e) {
                const reason = e instanceof Error ? e.message : "";
                gradingNote = `Your written answers couldn't be graded, so they weren't counted. ${reason}`.trim();
            }
        }

        const attempt = buildAttempt(quiz, points, activeSubject || undefined);
        if (attempt.total > 0) saveAttempt(attempt);
        setResults({ attempt, points, feedback, gradingNote });
        setPhase("done");
        submittingRef.current = false;
    }

    const locked = phase !== "taking";
    const done = phase === "done";
    const total = quiz?.questions.length ?? 0;
    const answeredCount = quiz
        ? quiz.questions.filter((_, i) => isAnswered(answers[i])).length
        : 0;
    const weakTopics = results
        ? Object.entries(results.attempt.topics)
            .filter(([, t]) => t.correct < t.total)
            .map(([topic]) => topic)
            .slice(0, 3)
        : [];

    const averageSeconds =
        types.reduce((sum, t) => sum + SECONDS_PER_QUESTION[t], 0) / types.length;
    const timedMinutes = Math.max(1, Math.round((count * averageSeconds) / 60));

    function renderChoices(q: McqQuestion | TrueFalseQuestion, qi: number) {
        const options = q.type === "mcq" ? q.options : ["True", "False"];
        const chosen = answers[qi];
        return (
            <div className="mt-4 space-y-2">
                {options.map((option, oi) => {
                    const isCorrect = oi === q.correctIndex;
                    const isChosen = chosen === oi;
                    let style = "border-slate-200 hover:bg-slate-50";
                    if (done && isCorrect) style = "border-green-500 bg-green-50";
                    else if (done && isChosen) style = "border-red-400 bg-red-50";
                    else if (isChosen) style = "border-indigo-500 bg-indigo-50";
                    const note = q.type === "mcq" ? q.optionNotes[oi] : "";

                    return (
                        <label
                            key={oi}
                            className={`flex items-start gap-3 rounded-xl border p-3 text-sm text-slate-800 ${style} ${locked ? "cursor-default" : "cursor-pointer"
                                }`}
                        >
                            <input
                                type="radio"
                                name={`q-${qi}`}
                                checked={isChosen}
                                disabled={locked}
                                onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                                className="mt-1"
                            />
                            <span>
                                {q.type === "mcq" && <span className="font-semibold">{LETTERS[oi]}. </span>}
                                {option}
                                {done && isCorrect && (
                                    <span className="ml-2 text-xs font-medium text-green-700">Correct answer</span>
                                )}
                                {done && isChosen && !isCorrect && (
                                    <span className="ml-2 text-xs font-medium text-red-700">Your answer</span>
                                )}
                                {done && !isCorrect && note && (
                                    <span
                                        className={`mt-1 block text-xs ${isChosen ? "text-red-700" : "text-slate-500"}`}
                                    >
                                        Why not: {note}
                                    </span>
                                )}
                            </span>
                        </label>
                    );
                })}
            </div>
        );
    }

    function renderQuestion(q: QuizQuestion, qi: number) {
        const answer = answers[qi];
        const points = done ? (results?.points[qi] ?? null) : undefined;

        return (
            <fieldset
                key={qi}
                className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm"
            >
                <legend className="px-1 text-xs font-medium text-indigo-700">
                    Question {qi + 1} of {total} · {q.topic}
                </legend>

                <div className="mb-3 flex flex-wrap gap-2">
                    <span className={chip}>{typeLabel(q.type)}</span>
                    <span className={`${chip} capitalize`}>{q.difficulty}</span>
                    <ResultChip points={points} />
                </div>

                <p className="font-medium text-slate-900">{q.question}</p>

                {(q.type === "mcq" || q.type === "truefalse") && renderChoices(q, qi)}

                {q.type === "fillblank" && (
                    <div className="mt-4">
                        <label htmlFor={`fill-${qi}`} className="sr-only">
                            Your answer
                        </label>
                        <input
                            id={`fill-${qi}`}
                            value={typeof answer === "string" ? answer : ""}
                            onChange={(e) => setAnswers((a) => ({ ...a, [qi]: e.target.value }))}
                            disabled={locked}
                            maxLength={120}
                            autoComplete="off"
                            placeholder="Type the missing word or phrase"
                            className="w-full rounded-xl border border-slate-300 bg-surface p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
                        />
                        {done && (
                            <p className="mt-2 text-sm text-slate-700">
                                <span className="font-medium">Accepted answers: </span>
                                {q.acceptedAnswers.join(", ")}
                            </p>
                        )}
                    </div>
                )}

                {q.type === "short" && (
                    <div className="mt-4">
                        <label htmlFor={`short-${qi}`} className="sr-only">
                            Your answer
                        </label>
                        <textarea
                            id={`short-${qi}`}
                            value={typeof answer === "string" ? answer : ""}
                            onChange={(e) => setAnswers((a) => ({ ...a, [qi]: e.target.value }))}
                            disabled={locked}
                            rows={4}
                            maxLength={800}
                            placeholder="Write your answer in one to three sentences"
                            className="w-full rounded-xl border border-slate-300 bg-surface p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
                        />
                        {done && (
                            <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                                {results?.feedback[qi] && <p>{results.feedback[qi]}</p>}
                                <p>
                                    <span className="font-medium">Model answer: </span>
                                    {q.modelAnswer}
                                </p>
                                <p className="font-medium">Key points:</p>
                                <ul className="list-disc space-y-1 pl-5">
                                    {q.keyPoints.map((point, k) => (
                                        <li key={k}>{point}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {done && (
                    <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                        <span className="font-medium">Why: </span>
                        {q.explanation}
                    </p>
                )}

                {done && typeof points === "number" && points < 1 && (
                    <MistakeExplainer
                        material={material}
                        question={q.question}
                        studentAnswer={describeAnswer(q, answer)}
                        correctAnswer={describeCorrect(q)}
                        explanation={q.explanation}
                        feedback={results?.feedback[qi]}
                    />
                )}
            </fieldset>
        );
    }

    return (
        <div className="space-y-8">
            {phase === "setup" && (
                <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                    <MaterialSources value={material} onLoad={setMaterial} />
                    <label htmlFor="material" className="block text-sm font-medium text-slate-700">
                        Paste your study material
                    </label>
                    <textarea
                        id="material"
                        value={material}
                        onChange={(e) => setMaterial(e.target.value)}
                        rows={10}
                        maxLength={40000}
                        placeholder="Paste the notes or textbook section you want to be quizzed on…"
                        className="mt-2 w-full rounded-xl border border-slate-300 bg-surface p-3 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                    <p className="mt-2 text-xs text-slate-500">{material.length} / 40000 characters</p>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="count" className="block text-sm font-medium text-slate-700">
                                Number of questions
                            </label>
                            <select
                                id="count"
                                value={count}
                                onChange={(e) => setCountOverride(Number(e.target.value))}
                                className="mt-2 w-full rounded-lg border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
                            >
                                <option value={5}>5</option>
                                <option value={8}>8</option>
                                <option value={10}>10</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="difficulty" className="block text-sm font-medium text-slate-700">
                                Difficulty
                            </label>
                            <select
                                id="difficulty"
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value as DifficultyChoice)}
                                className="mt-2 w-full rounded-lg border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
                            >
                                <option value="mixed">Mixed</option>
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>
                    </div>

                    <fieldset className="mt-5">
                        <legend className="text-sm font-medium text-slate-700">Question types</legend>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {QUESTION_TYPES.map((t) => {
                                const checked = types.includes(t.value);
                                return (
                                    <label
                                        key={t.value}
                                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${checked
                                            ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                            : "border-slate-300 text-slate-700 hover:bg-slate-50"
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleType(t.value)}
                                            className="h-4 w-4"
                                        />
                                        {t.label}
                                    </label>
                                );
                            })}
                        </div>
                        {types.includes("short") && (
                            <p className="mt-2 text-xs text-slate-500">
                                Written answers are graded by AI when you submit, which uses one AI request.
                            </p>
                        )}
                    </fieldset>
                    {profile.subjects.length > 0 && (
                        <div className="mt-5">
                            <label htmlFor="subject" className="block text-sm font-medium text-slate-700">
                                Subject <span className="text-slate-500">(optional)</span>
                            </label>
                            <select
                                id="subject"
                                value={activeSubject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="mt-2 w-full rounded-lg border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
                            >
                                <option value="">No subject</option>
                                {profile.subjects.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                            <p className="mt-1 text-xs text-slate-500">
                                Your results are grouped by subject in your progress.
                            </p>
                        </div>
                    )}
                    <FocusFromUrl onFocus={setFocus} onSubject={setSubject} />

                    <div className="mt-5">
                        <label htmlFor="focus" className="block text-sm font-medium text-slate-700">
                            Focus on a chapter or topic <span className="text-slate-500">(optional)</span>
                        </label>
                        <input
                            id="focus"
                            value={focus}
                            onChange={(e) => setFocus(e.target.value)}
                            maxLength={200}
                            placeholder='For example "Chapter 3", "pages 10-20" or "cell division"'
                            className="mt-2 w-full rounded-xl border border-slate-300 bg-surface p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                    </div>

                    <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={timed}
                            onChange={(e) => setTimed(e.target.checked)}
                            className="mt-0.5 h-4 w-4"
                        />
                        <span>
                            <span className="font-medium">Timed quiz</span>
                            <span className="block text-xs text-slate-500">
                                About {timedMinutes} minute{timedMinutes === 1 ? "" : "s"}. The quiz submits
                                automatically when time runs out.
                            </span>
                        </span>
                    </label>

                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={() => generate()}
                            disabled={loading || material.trim().length < 40}
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Building quiz…" : "Create quiz"}
                        </button>
                    </div>
                    <SlowHint active={loading} />
                    {error && (
                        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}
                </section>
            )}

            {quiz && phase !== "setup" && (
                <section className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-2xl font-semibold text-slate-900">{quiz.title}</h2>
                        <button
                            onClick={resetToSetup}
                            className="rounded-xl border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                            New quiz
                        </button>
                    </div>

                    {error && (
                        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    {notice && (
                        <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                            {notice}
                        </p>
                    )}

                    {phase === "taking" && deadline !== null && (
                        <div
                            className={`sticky top-[5.5rem] z-20 flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold backdrop-blur-xl ${remaining <= 60
                                ? "border-red-300 bg-red-50 text-red-700"
                                : "border-edge bg-surface/85 text-slate-800"
                                }`}
                        >
                            <span>Time left</span>
                            <span role="timer" className="tabular-nums">
                                {formatTime(remaining)}
                            </span>
                        </div>
                    )}

                    {done && results && (
                        <div className="space-y-4" aria-live="polite">
                            <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 p-6 text-white shadow-sm">
                                <p className="text-sm text-white/85">Your score</p>
                                <p className="mt-1 text-4xl font-bold">
                                    {results.attempt.total > 0
                                        ? `${formatPoints(results.attempt.score)} / ${results.attempt.total}`
                                        : "Not graded"}
                                </p>
                                {results.attempt.total > 0 && (
                                    <p className="mt-1 text-sm text-white/85">
                                        {Math.round((results.attempt.score / results.attempt.total) * 100)}% correct
                                    </p>
                                )}
                                <div className="mt-5 space-y-2">
                                    {Object.entries(results.attempt.topics).map(([topic, t]) => {
                                        const pct = Math.round((t.correct / t.total) * 100);
                                        const fill =
                                            pct === 100 ? "bg-emerald-300" : pct >= 50 ? "bg-amber-300" : "bg-rose-300";
                                        return (
                                            <div key={topic}>
                                                <div className="flex justify-between text-xs">
                                                    <span>{topic}</span>
                                                    <span>
                                                        {formatPoints(t.correct)}/{t.total} · {pct}%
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
                                                    <div className={`h-2.5 rounded-full ${fill}`} style={{ width: `${pct}%` }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {results.gradingNote && (
                                <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                                    {results.gradingNote}
                                </p>
                            )}

                            {weakTopics.length > 0 && (
                                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm">
                                    <p className="min-w-0 flex-1 text-sm text-slate-700">
                                        Missed points in: <span className="font-medium">{weakTopics.join(", ")}</span>
                                    </p>
                                    <button
                                        onClick={() => generate(weakTopics.join(", "))}
                                        disabled={loading}
                                        className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {loading ? "Building quiz…" : "Practice the topics I missed"}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {quiz.questions.map((q, qi) => renderQuestion(q, qi))}

                    {phase !== "done" && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-slate-500">
                                {phase === "grading"
                                    ? "Grading your written answers…"
                                    : `${answeredCount} of ${total} answered`}
                            </p>
                            <button
                                onClick={() => void handleSubmit()}
                                disabled={phase !== "taking" || (deadline === null && answeredCount < total)}
                                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {phase === "grading" ? "Grading…" : "Submit answers"}
                            </button>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}