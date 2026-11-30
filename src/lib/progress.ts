import type { QuizAttempt } from "@/lib/history";

export type DayActivity = { key: string; label: string; count: number; isToday: boolean };

export type Progress = {
    week: DayActivity[];
    weekTotal: number;
    streak: number;
    trend: { recent: number; earlier: number } | null;
};

const dayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, n: number) => {
    const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    copy.setDate(copy.getDate() + n);
    return copy;
};

const accuracy = (list: QuizAttempt[]) => {
    const correct = list.reduce((s, a) => s + a.score, 0);
    const total = list.reduce((s, a) => s + a.total, 0);
    return total ? Math.round((correct / total) * 100) : 0;
};

export function computeProgress(attempts: QuizAttempt[], now: Date): Progress {
    const perDay = new Map<string, number>();
    for (const a of attempts) {
        const key = dayKey(new Date(a.date));
        perDay.set(key, (perDay.get(key) ?? 0) + 1);
    }

    const todayKey = dayKey(now);
    const week: DayActivity[] = [];
    for (let i = 6; i >= 0; i--) {
        const d = addDays(now, -i);
        const key = dayKey(d);
        week.push({
            key,
            label: d.toLocaleDateString(undefined, { weekday: "short" }),
            count: perDay.get(key) ?? 0,
            isToday: key === todayKey,
        });
    }

    // Streak: consecutive days with at least one quiz. Today may still be empty.
    let streak = 0;
    let cursor = perDay.has(todayKey) ? now : addDays(now, -1);
    while (perDay.has(dayKey(cursor))) {
        streak += 1;
        cursor = addDays(cursor, -1);
    }

    // Trend: the last 3 quizzes against everything before them (needs at least 4 quizzes).
    const trend =
        attempts.length >= 4
            ? { recent: accuracy(attempts.slice(-3)), earlier: accuracy(attempts.slice(0, -3)) }
            : null;

    return { week, weekTotal: week.reduce((s, d) => s + d.count, 0), streak, trend };
}