"use client";

import Link from "next/link";
import { useCardStats } from "@/lib/flashcards-client";
import { useQuizHistory } from "@/lib/history";
import { useT, type TFunction, type TnFunction } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/en";
import { buildPlan, type PlanDay, type PlanTask, type TaskKind } from "@/lib/planner";
import { toggleDone, usePlanDone } from "@/lib/plan-done";
import { useLearningProfile } from "@/lib/profile-store";
import { recDetailText } from "@/lib/rec-text";
import { buildStudyStatus } from "@/lib/study-next";
import { useSubjectMaterial } from "@/lib/subject-material";
import { useToday } from "@/lib/use-today";

const KIND: Record<TaskKind, { labelKey: MessageKey; chip: string }> = {
    flashcards: { labelKey: "plan.kind.flashcards", chip: "bg-violet-100 text-violet-800" },
    practice: { labelKey: "plan.kind.practice", chip: "bg-amber-100 text-amber-800" },
    quiz: { labelKey: "plan.kind.quiz", chip: "bg-sky-100 text-sky-800" },
    goal: { labelKey: "plan.kind.goal", chip: "bg-emerald-100 text-emerald-800" },
};

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (ms: number) => {
    const d = new Date(ms);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

function taskTitle(task: PlanTask, t: TFunction, tn: TnFunction): string {
    const spec = task.spec;
    switch (spec.type) {
        case "flashcards":
            return tn("plan.task.flashcards", spec.count);
        case "practice":
            return t("plan.task.practice", { label: spec.rec.label });
        case "quiz":
            return t("plan.task.quiz");
        case "goalDue":
            return t("plan.task.goalDue", { text: spec.text });
        case "goalOverdue":
            return t("plan.task.overdue", { text: spec.text });
    }
}

function taskDetail(task: PlanTask, t: TFunction, tn: TnFunction): string {
    const spec = task.spec;
    switch (spec.type) {
        case "flashcards":
            return spec.focus
                ? t("plan.task.flashcards.focus", { label: spec.focus })
                : t("plan.task.flashcards.hard");
        case "practice":
            return recDetailText(spec.rec, t, tn);
        case "quiz":
            return t("plan.task.quiz.detail");
        case "goalDue":
            return t("plan.task.goalDue.detail");
        case "goalOverdue":
            return tn("plan.task.overdue.detail", spec.days);
    }
}

export default function StudyPlanner() {
    const { t, tn, locale } = useT();
    const history = useQuizHistory();
    const { profile, ready: profileReady } = useLearningProfile();
    const cardStats = useCardStats();
    const { docs } = useSubjectMaterial();
    const today = useToday();
    const todayKey = today === null ? "" : dayKey(today);
    const done = usePlanDone(todayKey);

    if (!history.ready || !profileReady || !cardStats.ready || today === null) {
        return <div className="h-96 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />;
    }

    const status = buildStudyStatus(history.attempts, profile, cardStats, today, 12);
    const plan = buildPlan({
        today,
        profile,
        recommendations: status.recommendations,
        dueAts: cardStats.dueAts,
        docs,
    });

    const studyDayCount = plan.filter((d) => d.isStudyDay).length;
    const totalMinutes = plan.reduce((sum, d) => sum + d.minutes, 0);
    const bare = !status.hasHistory && profile.subjects.length === 0 && profile.goals.length === 0;

    const dayLabel = (day: PlanDay) => {
        if (day.index === 0) return t("plan.today");
        if (day.index === 1) return t("plan.tomorrow");
        return new Date(day.start).toLocaleDateString(locale === "am" ? "am-ET" : undefined, {
            weekday: "long",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">{t("plan.title")}</h2>
                        <p className="mt-1 text-sm text-slate-600">
                            {tn("plan.summary", studyDayCount, { minutes: totalMinutes })}{" "}
                            {tn("plan.target", profile.weeklyDays)}
                        </p>
                    </div>
                    <Link href="/profile" className="text-sm font-medium text-indigo-700 hover:underline">
                        {t("plan.change")}
                    </Link>
                </div>

                {bare && (
                    <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">
                        {t("plan.bare")}
                    </p>
                )}

                <ul className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
                    {plan.map((day) => (
                        <li key={day.index} className={`px-5 py-4 ${day.index === 0 ? "bg-indigo-50" : ""}`}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="font-semibold text-slate-900">{dayLabel(day)}</h3>
                                <p className="text-xs text-slate-500">
                                    {day.tasks.length === 0
                                        ? t("plan.rest")
                                        : day.minutes > 0
                                            ? t("plan.about", { n: day.minutes })
                                            : ""}
                                </p>
                            </div>

                            {day.tasks.length > 0 && (
                                <ul className="mt-3 space-y-3">
                                    {day.tasks.map((task) => {
                                        const style = KIND[task.kind];
                                        const title = taskTitle(task, t, tn);
                                        const canTick = day.index === 0 && task.kind !== "goal";
                                        const isDone = canTick && done.includes(task.id);
                                        return (
                                            <li key={task.id} className="flex items-start gap-3">
                                                {canTick ? (
                                                    <input
                                                        type="checkbox"
                                                        checked={isDone}
                                                        onChange={() => toggleDone(todayKey, task.id)}
                                                        aria-label={t("plan.tick", { title })}
                                                        className="mt-1 h-4 w-4 shrink-0"
                                                    />
                                                ) : (
                                                    <span className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                                                )}
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span
                                                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.chip}`}
                                                        >
                                                            {t(style.labelKey)}
                                                        </span>
                                                        {task.minutes > 0 && (
                                                            <span className="text-xs text-slate-500">
                                                                {t("plan.min", { n: task.minutes })}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <Link
                                                        href={task.href}
                                                        className={`mt-1 block text-sm font-semibold hover:text-indigo-700 ${isDone ? "text-slate-500 line-through" : "text-slate-900"
                                                            }`}
                                                    >
                                                        {title}
                                                    </Link>
                                                    <p className="mt-0.5 text-sm text-slate-600">
                                                        {taskDetail(task, t, tn)}
                                                    </p>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </li>
                    ))}
                </ul>
            </section>

            <p className="text-xs text-slate-500">{t("plan.footnote")}</p>
        </div>
    );
}