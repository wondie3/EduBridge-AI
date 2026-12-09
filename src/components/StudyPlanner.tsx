"use client";

import Link from "next/link";
import { useCardStats } from "@/lib/flashcards-client";
import { useQuizHistory } from "@/lib/history";
import { buildPlan, type TaskKind } from "@/lib/planner";
import { toggleDone, usePlanDone } from "@/lib/plan-done";
import { useLearningProfile } from "@/lib/profile-store";
import { buildStudyStatus } from "@/lib/study-next";
import { useSubjectMaterial } from "@/lib/subject-material";
import { useToday } from "@/lib/use-today";

const KIND: Record<TaskKind, { label: string; chip: string }> = {
    flashcards: { label: "Flashcards", chip: "bg-violet-100 text-violet-800" },
    practice: { label: "Practice", chip: "bg-amber-100 text-amber-800" },
    quiz: { label: "Quiz", chip: "bg-sky-100 text-sky-800" },
    goal: { label: "Goal", chip: "bg-emerald-100 text-emerald-800" },
};

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (ms: number) => {
    const d = new Date(ms);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export default function StudyPlanner() {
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

    return (
        <div className="space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">The next 7 days</h2>
                        <p className="mt-1 text-sm text-slate-600">
                            {studyDayCount} study day{studyDayCount === 1 ? "" : "s"} and about {totalMinutes}{" "}
                            minutes in total. Your target is {profile.weeklyDays} day
                            {profile.weeklyDays === 1 ? "" : "s"} a week.
                        </p>
                    </div>
                    <Link href="/profile" className="text-sm font-medium text-indigo-700 hover:underline">
                        Change target or goals
                    </Link>
                </div>

                {bare && (
                    <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">
                        Add your subjects and goals in your profile, and take a quiz or review some flashcards.
                        The plan then fills with what you actually need to work on.
                    </p>
                )}

                <ul className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
                    {plan.map((day) => (
                        <li key={day.index} className={`px-5 py-4 ${day.index === 0 ? "bg-indigo-50" : ""}`}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="font-semibold text-slate-900">{day.label}</h3>
                                <p className="text-xs text-slate-500">
                                    {day.tasks.length === 0
                                        ? "Rest day"
                                        : day.minutes > 0
                                            ? `about ${day.minutes} min`
                                            : ""}
                                </p>
                            </div>

                            {day.tasks.length > 0 && (
                                <ul className="mt-3 space-y-3">
                                    {day.tasks.map((task) => {
                                        const style = KIND[task.kind];
                                        const canTick = day.index === 0 && task.kind !== "goal";
                                        const isDone = canTick && done.includes(task.id);
                                        return (
                                            <li key={task.id} className="flex items-start gap-3">
                                                {canTick ? (
                                                    <input
                                                        type="checkbox"
                                                        checked={isDone}
                                                        onChange={() => toggleDone(todayKey, task.id)}
                                                        aria-label={`Mark "${task.title}" as done`}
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
                                                            {style.label}
                                                        </span>
                                                        {task.minutes > 0 && (
                                                            <span className="text-xs text-slate-500">{task.minutes} min</span>
                                                        )}
                                                    </div>
                                                    <Link
                                                        href={task.href}
                                                        className={`mt-1 block text-sm font-semibold hover:text-indigo-700 ${isDone ? "text-slate-500 line-through" : "text-slate-900"
                                                            }`}
                                                    >
                                                        {task.title}
                                                    </Link>
                                                    <p className="mt-0.5 text-sm text-slate-600">{task.detail}</p>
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

            <p className="text-xs text-slate-500">
                This plan is worked out from your quizzes, flashcards, goals, and weekly target. It uses no
                AI requests, and it updates as you study. Ticks on today&apos;s tasks are saved in this
                browser only.
            </p>
        </div>
    );
}