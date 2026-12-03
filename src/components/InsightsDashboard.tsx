"use client";

import Link from "next/link";
import { clearHistory, useQuizHistory, type QuizAttempt } from "@/lib/history";
import ScoreTrend from "@/components/ScoreTrend";

type TopicStat = { label: string; correct: number; total: number; pct: number };

// Group by lowercase label so "Cache Control" and "cache control" count as one topic.
function aggregateTopics(attempts: QuizAttempt[]): TopicStat[] {
    const map = new Map<string, { label: string; correct: number; total: number }>();
    for (const a of attempts) {
        for (const [label, r] of Object.entries(a.topics)) {
            const key = label.trim().toLowerCase();
            const cur = map.get(key) ?? { label: label.trim(), correct: 0, total: 0 };
            cur.correct += r.correct;
            cur.total += r.total;
            map.set(key, cur);
        }
    }
    return [...map.values()]
        .map((t) => ({ ...t, pct: t.total ? Math.round((t.correct / t.total) * 100) : 0 }))
        .sort((a, b) => a.pct - b.pct || b.total - a.total);
}

function statusOf(t: TopicStat) {
    if (t.total < 2)
        return { label: "Too few answers", bar: "bg-slate-400", chip: "bg-slate-100 text-slate-600" };
    if (t.pct >= 80)
        return { label: "Strong", bar: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-700" };
    if (t.pct >= 60)
        return { label: "Getting there", bar: "bg-amber-500", chip: "bg-amber-50 text-amber-700" };
    return { label: "Needs work", bar: "bg-rose-500", chip: "bg-rose-50 text-rose-700" };
}

export default function InsightsDashboard() {
    const { attempts, ready } = useQuizHistory();

    if (!ready) {
        return <p className="text-sm text-slate-500">Loading your insights…</p>;
    }

    if (attempts.length === 0) {
        return (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-surface p-8 text-center">
                <p className="text-lg font-semibold text-slate-900">No quiz results yet</p>
                <p className="mt-2 text-sm text-slate-600">
                    Take a quiz and your strengths and weak spots will show up here.
                </p>
                <Link
                    href="/quiz"
                    className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    Take a quiz
                </Link>
            </section>
        );
    }

    const topics = aggregateTopics(attempts);
    const totalCorrect = attempts.reduce((s, a) => s + a.score, 0);
    const totalAnswered = attempts.reduce((s, a) => s + a.total, 0);
    const overall = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
    const focus = topics.filter((t) => t.total >= 2 && t.pct < 70).slice(0, 3);
    const recent = attempts.slice(-5).reverse();

    return (
        <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-indigo-50 p-5">
                    <p className="text-sm text-indigo-700">Quizzes taken</p>
                    <p className="mt-1 text-3xl font-bold text-indigo-900">{attempts.length}</p>
                </div>
                <div className="rounded-2xl bg-sky-50 p-5">
                    <p className="text-sm text-sky-700">Overall accuracy</p>
                    <p className="mt-1 text-3xl font-bold text-sky-900">{overall}%</p>
                </div>
                <div className="rounded-2xl bg-violet-50 p-5">
                    <p className="text-sm text-violet-700">Topics tracked</p>
                    <p className="mt-1 text-3xl font-bold text-violet-900">{topics.length}</p>
                </div>
            </div>

            <section className="rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 p-6 text-white shadow-sm">
                <h2 className="text-lg font-semibold">Where to focus next</h2>
                {focus.length > 0 ? (
                    <>
                        <ul className="mt-3 space-y-1 text-sm">
                            {focus.map((t) => (
                                <li key={t.label}>
                                    <span className="font-semibold">{t.label}</span> — {t.correct}/{t.total}{" "}
                                    correct ({t.pct}%)
                                </li>
                            ))}
                        </ul>
                        <div className="mt-4 flex flex-wrap gap-3">
                            <Link
                                href="/tutor"
                                className="rounded-xl bg-white/20 px-4 py-2 text-sm font-medium hover:bg-white/30"
                            >
                                Ask the Tutor
                            </Link>
                            <Link
                                href="/notes"
                                className="rounded-xl bg-white/20 px-4 py-2 text-sm font-medium hover:bg-white/30"
                            >
                                Make notes
                            </Link>
                            <Link
                                href="/quiz"
                                className="rounded-xl bg-white/20 px-4 py-2 text-sm font-medium hover:bg-white/30"
                            >
                                Practice again
                            </Link>
                        </div>
                    </>
                ) : (
                    <p className="mt-2 text-sm text-white/85">
                        Nothing is falling behind right now. Keep taking quizzes to build a clearer
                        picture of your weak spots.
                    </p>
                )}
            </section>

            <section>
                <h2 className="text-lg font-semibold text-slate-900">Score trend</h2>
                <p className="mt-1 text-sm text-slate-600">Your accuracy on each recent quiz.</p>
                <div className="mt-4 rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm sm:p-6">
                    <ScoreTrend attempts={attempts} />
                </div>
            </section>
            <section>
                <h2 className="text-lg font-semibold text-slate-900">Topic mastery</h2>
                <p className="mt-1 text-sm text-slate-600">Weakest topics first.</p>
                <div className="mt-4 space-y-3">
                    {topics.map((t) => {
                        const s = statusOf(t);
                        return (
                            <div
                                key={t.label}
                                className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-medium text-slate-900">{t.label}</p>
                                    <div className="flex items-center gap-3 text-sm text-slate-600">
                                        <span>
                                            {t.correct}/{t.total} · {t.pct}%
                                        </span>
                                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${s.chip}`}>
                                            {s.label}
                                        </span>
                                    </div>
                                </div>
                                <div
                                    role="progressbar"
                                    aria-valuenow={t.pct}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-label={`${t.label}: ${t.pct}% correct`}
                                    className="mt-3 h-2.5 rounded-full bg-slate-100"
                                >
                                    <div className={`h-2.5 rounded-full ${s.bar}`} style={{ width: `${t.pct}%` }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section>
                <h2 className="text-lg font-semibold text-slate-900">Recent quizzes</h2>
                <ul className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-surface shadow-sm">
                    {recent.map((a) => (
                        <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                            <div className="min-w-0">
                                <p className="truncate font-medium text-slate-900">{a.title}</p>
                                <p className="text-xs text-slate-500">
                                    {new Date(a.date).toLocaleDateString(undefined, {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                    })}
                                </p>
                            </div>
                            <p className="shrink-0 font-semibold text-slate-800">
                                {a.score}/{a.total}
                            </p>
                        </li>
                    ))}
                </ul>
            </section>

            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <p className="text-xs text-slate-500">
                    Saved to your account, so it follows you to other devices.
                </p>
                <button
                    onClick={() => {
                        if (window.confirm("Clear all quiz history from your account?")) {
                            clearHistory().catch(() =>
                                window.alert("Couldn't clear your history. Please try again."),
                            );
                        }
                    }}
                    className="rounded-lg border border-slate-300 bg-surface px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                    Clear history
                </button>
            </div>
        </div>
    );
}