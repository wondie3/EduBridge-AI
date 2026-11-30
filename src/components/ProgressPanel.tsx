"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useQuizHistory } from "@/lib/history";
import { computeProgress } from "@/lib/progress";

const subscribe = () => () => { };
const getToday = () => new Date().setHours(0, 0, 0, 0);
const getServerToday = () => null;

export default function ProgressPanel() {
    const { attempts, ready } = useQuizHistory();
    const today = useSyncExternalStore<number | null>(subscribe, getToday, getServerToday);

    if (!ready || today === null) {
        return <div className="h-64 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />;
    }

    const p = computeProgress(attempts, new Date(today));
    const max = Math.max(1, ...p.week.map((d) => d.count));
    const studiedToday = (p.week[p.week.length - 1]?.count ?? 0) > 0;

    let headline = "Start with a quiz";
    let detail = "Your first quiz unlocks your progress tracking.";
    let link = { href: "/quiz", label: "Take a quiz" };
    if (p.trend) {
        const diff = p.trend.recent - p.trend.earlier;
        if (diff >= 5) {
            headline = "You're improving";
            detail = `Your last 3 quizzes averaged ${p.trend.recent}%, up from ${p.trend.earlier}% before.`;
            link = { href: "/insights", label: "See your topics" };
        } else if (diff <= -5) {
            headline = "A small dip lately";
            detail = `Your last 3 quizzes averaged ${p.trend.recent}%, down from ${p.trend.earlier}%. Reviewing weak topics can help.`;
            link = { href: "/insights", label: "Review weak topics" };
        } else {
            headline = "Holding steady";
            detail = `Your last 3 quizzes averaged ${p.trend.recent}%.`;
            link = { href: "/quiz", label: "Practice again" };
        }
    } else if (attempts.length > 0) {
        headline = "Nice start";
        detail = "Take a few more quizzes and we'll show how your scores are changing.";
    }

    const summary = p.week.map((d) => `${d.label} ${d.count}`).join(", ");

    return (
        <div className="grid gap-5 lg:grid-cols-3">
            <section
                aria-labelledby="week-heading"
                className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm lg:col-span-2"
            >
                <h3 id="week-heading" className="font-semibold text-slate-900">
                    Weekly activity
                </h3>
                <p className="text-sm text-slate-500">
                    {p.weekTotal === 0
                        ? "No quizzes in the last 7 days"
                        : `${p.weekTotal} quiz${p.weekTotal === 1 ? "" : "zes"} in the last 7 days`}
                </p>

                <div
                    role="img"
                    aria-label={`Quizzes per day for the last 7 days: ${summary}`}
                    className="mt-6 flex items-end justify-between gap-2"
                >
                    {p.week.map((d) => (
                        <div key={d.key} className="flex flex-1 flex-col items-center gap-2">
                            <div className="flex h-28 w-full items-end justify-center">
                                <div
                                    title={`${d.label}: ${d.count}`}
                                    className={`w-6 rounded-full sm:w-8 ${d.count === 0
                                            ? "bg-slate-200"
                                            : d.isToday
                                                ? "bg-indigo-600"
                                                : "bg-indigo-300"
                                        }`}
                                    style={{ height: d.count ? `${Math.max(14, (d.count / max) * 100)}%` : "6%" }}
                                />
                            </div>
                            <span
                                className={`text-xs ${d.isToday ? "font-semibold text-indigo-700" : "text-slate-500"
                                    }`}
                            >
                                {d.label}
                            </span>
                        </div>
                    ))}
                </div>
            </section>

            <div className="grid gap-5">
                <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-sm">
                    <p className="text-sm text-white/85">Current streak</p>
                    <p className="mt-1 text-4xl font-bold">
                        {p.streak} {p.streak === 1 ? "day" : "days"}
                    </p>
                    <p className="mt-1 text-sm text-white/85">
                        {p.streak === 0
                            ? "Take a quiz today to start a streak."
                            : studiedToday
                                ? "You studied today. Come back tomorrow to keep it going."
                                : "Take a quiz today to keep your streak alive."}
                    </p>
                </div>

                <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-6">
                    <p className="font-semibold text-indigo-900">{headline}</p>
                    <p className="mt-1 text-sm text-slate-700">{detail}</p>
                    <Link
                        href={link.href}
                        className="mt-3 inline-block text-sm font-medium text-indigo-700 hover:underline"
                    >
                        {link.label}
                    </Link>
                </div>
            </div>
        </div>
    );
}