"use client";

import Link from "next/link";
import { useCardStats } from "@/lib/flashcards-client";
import { useQuizHistory } from "@/lib/history";
import { useT, type TFunction, type TnFunction } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/en";
import { useLearningProfile } from "@/lib/profile-store";
import { buildStudyStatus, type ReasonKind, type Recommendation } from "@/lib/study-next";
import { useSubjectMaterial } from "@/lib/subject-material";
import { useToday } from "@/lib/use-today";

const KIND: Record<ReasonKind, { labelKey: MessageKey; chip: string }> = {
    "needs-work": { labelKey: "kind.needsWork", chip: "bg-rose-100 text-rose-800" },
    "review-soon": { labelKey: "kind.reviewSoon", chip: "bg-amber-100 text-amber-800" },
    "keep-fresh": { labelKey: "kind.keepFresh", chip: "bg-emerald-100 text-emerald-800" },
    "more-practice": { labelKey: "kind.morePractice", chip: "bg-sky-100 text-sky-800" },
    cards: { labelKey: "kind.cards", chip: "bg-violet-100 text-violet-800" },
};

const cardClass = "rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm";
const actionClass =
    "rounded-full bg-indigo-100 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-200";

// Writes the recommendation's explanation in the chosen language.
function detailText(rec: Recommendation, t: TFunction, tn: TnFunction): string {
    const v = rec.detailVars;
    const days = v.days ?? 0;
    const ago = days === 0 ? t("ago.today") : tn("ago.days", days);

    switch (rec.detailKind) {
        case "morePractice":
            return tn("detail.morePractice", v.count ?? 0);
        case "needsWork":
            return t("detail.needsWork", {
                mastery: v.mastery ?? 0,
                correct: v.correct ?? "0",
                total: v.total ?? 0,
                ago,
            });
        case "reviewSoon":
            return t("detail.reviewSoon", { mastery: v.mastery ?? 0, ago });
        case "keepFresh":
            return t("detail.keepFresh", { mastery: v.mastery ?? 0, ago });
        case "cards":
            return tn("detail.cards", v.total ?? 0, { struggling: v.struggling ?? 0 });
    }
}

export default function StudyNext({
    limit = 3,
    showAllLink = false,
    hideWhenEmpty = false,
}: {
    limit?: number;
    showAllLink?: boolean;
    hideWhenEmpty?: boolean;
}) {
    const { t, tn } = useT();
    const history = useQuizHistory();
    const { profile, ready: profileReady } = useLearningProfile();
    const cardStats = useCardStats();
    const { docs, notes } = useSubjectMaterial();
    const today = useToday();

    if (!history.ready || !profileReady || !cardStats.ready || today === null) {
        return hideWhenEmpty ? null : (
            <div className="h-48 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />
        );
    }

    const status = buildStudyStatus(history.attempts, profile, cardStats, today, limit);

    if (!status.hasHistory) {
        if (hideWhenEmpty) return null;
        return (
            <section aria-labelledby="study-next-heading" className={cardClass}>
                <h2 id="study-next-heading" className="text-lg font-semibold text-slate-900">
                    {t("next.title")}
                </h2>
                <p className="mt-2 text-sm text-slate-600">{t("next.emptyBody")}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                        href="/quiz"
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {t("next.takeQuiz")}
                    </Link>
                    <Link
                        href="/profile"
                        className="rounded-xl border border-slate-300 bg-surface px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                        {t("next.setupProfile")}
                    </Link>
                </div>
            </section>
        );
    }

    const remaining = Math.max(0, status.weeklyTarget - status.studyDays);
    const goal = status.goal;
    let goalText = "";
    if (goal) {
        goalText =
            goal.daysLeft < 0
                ? tn("goal.overdue", Math.abs(goal.daysLeft), { text: goal.text })
                : goal.daysLeft === 0
                    ? t("goal.today", { text: goal.text })
                    : tn("goal.soon", goal.daysLeft, { text: goal.text });
    }

    return (
        <section aria-labelledby="study-next-heading" className={cardClass}>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 id="study-next-heading" className="text-lg font-semibold text-slate-900">
                        {t("next.title")}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">{t("next.subtitle")}</p>
                </div>
                <div className="flex gap-4 text-sm font-medium">
                    <Link href="/planner" className="text-indigo-700 hover:underline">
                        {t("next.planWeek")}
                    </Link>
                    <Link href="/profile" className="text-indigo-700 hover:underline">
                        {t("next.subjectsGoals")}
                    </Link>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                <div className="flex gap-1" aria-hidden="true">
                    {Array.from({ length: status.weeklyTarget }).map((_, i) => (
                        <span
                            key={i}
                            className={`h-2.5 w-6 rounded-full ${i < status.studyDays ? "bg-emerald-500" : "bg-slate-200"
                                }`}
                        />
                    ))}
                </div>
                <p>
                    {remaining === 0
                        ? tn("week.reached", status.studyDays)
                        : t("week.progress", {
                            done: status.studyDays,
                            target: status.weeklyTarget,
                            left: remaining,
                        })}
                </p>
            </div>

            {goal && (
                <p
                    className={`mt-3 rounded-xl px-3 py-2 text-sm ${goal.daysLeft <= 7 ? "bg-amber-50 text-amber-800" : "bg-slate-50 text-slate-700"
                        }`}
                >
                    {goalText}
                </p>
            )}

            {status.recommendations.length === 0 ? (
                <p className="mt-4 text-sm text-slate-700">{t("next.allGood")}</p>
            ) : (
                <ul className="mt-4 space-y-3">
                    {status.recommendations.map((rec) => {
                        const style = KIND[rec.kind];

                        // Material you already have for this subject (the newest first).
                        const subjectKey = rec.subject?.toLowerCase();
                        const doc = subjectKey
                            ? docs.find((d) => d.subject?.toLowerCase() === subjectKey)
                            : undefined;
                        const savedNote = subjectKey
                            ? notes.find((n) => n.subject?.toLowerCase() === subjectKey)
                            : undefined;

                        const primary =
                            rec.source === "cards"
                                ? {
                                    href: rec.deckId ? `/flashcards/${rec.deckId}` : "/flashcards",
                                    label: t("action.reviewCards"),
                                }
                                : {
                                    href:
                                        `/quiz?focus=${encodeURIComponent(rec.label)}` +
                                        (rec.subject ? `&subject=${encodeURIComponent(rec.subject)}` : "") +
                                        (doc ? `&doc=${doc.id}` : ""),
                                    label: t("action.practice"),
                                };
                        const explain = `/chat?q=${encodeURIComponent(
                            `Explain "${rec.label}" in simple terms with a short example, then ask me two practice questions.`,
                        )}`;

                        return (
                            <li key={rec.key} className="rounded-xl border border-slate-200 p-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.chip}`}
                                    >
                                        {t(style.labelKey)}
                                    </span>
                                    {rec.subject && (
                                        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                                            {rec.subject}
                                        </span>
                                    )}
                                </div>
                                <p className="mt-2 font-semibold text-slate-900">{rec.label}</p>
                                <p className="mt-1 text-sm text-slate-600">{detailText(rec, t, tn)}</p>
                                {rec.source === "quiz" && doc && (
                                    <p className="mt-1 text-xs text-slate-500">
                                        {t("next.usesFile", { title: doc.title })}
                                    </p>
                                )}
                                <div className="mt-3 flex flex-wrap gap-2">
                                    <Link href={primary.href} className={actionClass}>
                                        {primary.label}
                                    </Link>
                                    {savedNote && (
                                        <Link href={`/notes/saved/${savedNote.id}`} className={actionClass}>
                                            {t("action.openNotes")}
                                        </Link>
                                    )}
                                    <Link href={explain} className={actionClass}>
                                        {t("action.explain")}
                                    </Link>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            {showAllLink && (
                <p className="mt-4 text-right text-sm">
                    <Link href="/insights" className="font-medium text-indigo-700 hover:underline">
                        {t("stats.seeAll")}
                    </Link>
                </p>
            )}
        </section>
    );
}