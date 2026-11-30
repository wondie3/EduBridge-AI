"use client";

import Link from "next/link";
import { ClipboardList, Lightbulb, TrendingUp } from "lucide-react";
import { summarize, useQuizHistory } from "@/lib/history";

export default function StatsRow() {
    const { attempts, ready } = useQuizHistory();
    const s = summarize(attempts);
    const empty = ready && attempts.length === 0;

    const cards = [
        {
            label: "Quizzes taken",
            value: ready ? String(s.quizzes) : "–",
            hint: empty ? "Take a quiz to get started" : "Saved in this browser",
            icon: ClipboardList,
            box: "border-blue-200 bg-blue-100",
            chip: "text-blue-600",
            labelColor: "text-blue-800",
            valueColor: "text-blue-950",
            valueSize: "text-3xl",
        },
        {
            label: "Overall accuracy",
            value: ready && s.accuracy !== null ? `${s.accuracy}%` : "–",
            hint: empty ? "Shown after your first quiz" : "Across all your quizzes",
            icon: TrendingUp,
            box: "border-emerald-200 bg-emerald-100",
            chip: "text-emerald-600",
            labelColor: "text-emerald-800",
            valueColor: "text-emerald-950",
            valueSize: "text-3xl",
        },
        {
            label: "Focus topic",
            value: ready && s.focusTopic ? s.focusTopic : "–",
            hint: !ready
                ? ""
                : empty
                    ? "We'll find it from your quizzes"
                    : s.focusTopic
                        ? "Worth reviewing next"
                        : "No weak spots yet",
            icon: Lightbulb,
            box: "border-violet-200 bg-violet-100",
            chip: "text-violet-600",
            labelColor: "text-violet-800",
            valueColor: "text-violet-950",
            valueSize: "text-xl",
        },
    ];

    return (
        <section aria-label="Your stats">
            <div className="grid gap-4 sm:grid-cols-3">
                {cards.map(({ label, value, hint, icon: Icon, box, chip, labelColor, valueColor, valueSize }) => (
                    <div key={label} className={`rounded-2xl border p-5 shadow-sm ${box}`}>
                        <div className="flex items-center gap-3">
                            <span
                                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-surface shadow-sm ${chip}`}
                            >
                                <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <p className={`text-sm font-semibold ${labelColor}`}>{label}</p>
                        </div>
                        <p className={`mt-3 break-words font-bold leading-9 ${valueSize} ${valueColor}`}>
                            {value}
                        </p>
                        <p className="mt-1 text-xs text-slate-700">{hint}</p>
                    </div>
                ))}
            </div>
            <p className="mt-3 text-right text-sm">
                <Link href="/insights" className="font-medium text-indigo-700 hover:underline">
                    See all insights
                </Link>
            </p>
        </section>
    );
}