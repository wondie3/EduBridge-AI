"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { ClipboardList, Lightbulb, TrendingUp } from "lucide-react";
import PulseOnView from "@/components/PulseOnView";
import { summarize, useQuizHistory } from "@/lib/history";
import { SPRING_TILE } from "@/lib/card-effects";
import { useT } from "@/lib/i18n";

export default function StatsRow() {
    const { t } = useT();
    const { attempts, ready } = useQuizHistory();
    const s = summarize(attempts);
    const empty = ready && attempts.length === 0;

    const cards = [
        {
            label: t("stats.quizzes"),
            value: ready ? String(s.quizzes) : "–",
            hint: empty ? t("stats.quizzesEmpty") : t("stats.quizzesSaved"),
            icon: ClipboardList,
            box: "border-blue-200 bg-blue-100",
            chip: "text-blue-600",
            labelColor: "text-blue-800",
            valueColor: "text-blue-950",
            valueSize: "text-3xl",
            glow: "rgba(37, 99, 235, 0.55)",
        },
        {
            label: t("stats.accuracy"),
            value: ready && s.accuracy !== null ? `${s.accuracy}%` : "–",
            hint: empty ? t("stats.accuracyEmpty") : t("stats.accuracyAll"),
            icon: TrendingUp,
            box: "border-emerald-200 bg-emerald-100",
            chip: "text-emerald-600",
            labelColor: "text-emerald-800",
            valueColor: "text-emerald-950",
            valueSize: "text-3xl",
            glow: "rgba(16, 185, 129, 0.55)",
        },
        {
            label: t("stats.focus"),
            value: ready && s.focusTopic ? s.focusTopic : "–",
            hint: !ready
                ? ""
                : empty
                    ? t("stats.focusEmpty")
                    : s.focusTopic
                        ? t("stats.focusNext")
                        : t("stats.focusNone"),
            icon: Lightbulb,
            box: "border-violet-200 bg-violet-100",
            chip: "text-violet-600",
            labelColor: "text-violet-800",
            valueColor: "text-violet-950",
            valueSize: "text-xl",
            glow: "rgba(139, 92, 246, 0.6)",
        },
    ];

    return (
        <section aria-label={t("stats.label")}>
            <div className="grid gap-4 sm:grid-cols-3">
                {cards.map(
                    ({ label, value, hint, icon: Icon, box, chip, labelColor, valueColor, valueSize, glow }, i) => (
                        <PulseOnView key={i} className="flex">
                            <Link
                                href="/insights"
                                style={{ "--glow": glow } as CSSProperties}
                                className={`block flex-1 rounded-2xl border p-5 shadow-sm ${box} ${SPRING_TILE}`}
                            >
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
                            </Link>
                        </PulseOnView>
                    ),
                )}
            </div>
            <p className="mt-3 text-right text-sm">
                <Link href="/insights" className="font-medium text-indigo-700 hover:underline">
                    {t("stats.seeAll")}
                </Link>
            </p>
        </section>
    );
}