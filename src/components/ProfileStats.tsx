"use client";

import Link from "next/link";
import { useQuizHistory } from "@/lib/history";

export default function ProfileStats() {
    const { attempts, ready } = useQuizHistory();

    if (!ready) {
        return <div className="h-32 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />;
    }

    const answered = attempts.reduce((s, a) => s + a.total, 0);
    const correct = attempts.reduce((s, a) => s + a.score, 0);
    const topics = new Set<string>();
    attempts.forEach((a) => Object.keys(a.topics).forEach((t) => topics.add(t.trim().toLowerCase())));
    const last = attempts[attempts.length - 1];

    const items = [
        { label: "Quizzes taken", value: String(attempts.length) },
        { label: "Questions answered", value: String(answered) },
        { label: "Overall accuracy", value: answered ? `${Math.round((correct / answered) * 100)}%` : "–" },
        { label: "Topics studied", value: String(topics.size) },
        {
            label: "Last quiz",
            value: last
                ? new Date(last.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })
                : "–",
        },
    ];

    return (
        <div>
            <div className="grid gap-3 sm:grid-cols-3">
                {items.map((i) => (
                    <div key={i.label} className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm">
                        <p className="text-xs font-medium text-slate-500">{i.label}</p>
                        <p className="mt-1 text-2xl font-bold text-slate-900">{i.value}</p>
                    </div>
                ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">
                This data is saved only in this browser. You can download or clear it in{" "}
                <Link href="/settings" className="font-medium text-indigo-700 hover:underline">
                    Settings
                </Link>
                .
            </p>
        </div>
    );
}