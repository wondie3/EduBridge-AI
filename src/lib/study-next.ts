import type { CardTopicStat } from "@/lib/flashcards-types";
import type { QuizAttempt } from "@/lib/history";
import type { LearningProfile } from "@/lib/learning-profile";

const DAY_MS = 86_400_000;
// A result counts half as much for every 14 days that pass.
const HALF_LIFE_DAYS = 14;

const NEEDS_WORK_BELOW = 60;
const REVIEW_BELOW = 85;
const REVIEW_AFTER_DAYS = 7;
const KEEP_FRESH_AFTER_DAYS = 21;

export type Confidence = "low" | "medium" | "high";

export type TopicMastery = {
    key: string;
    label: string;
    subject: string | null;
    mastery: number; // 0-100, recent results count more
    correct: number;
    total: number;
    attempts: number;
    lastPracticed: number;
    daysSince: number;
    confidence: Confidence;
};

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const weightFor = (ageDays: number) => Math.pow(0.5, Math.max(0, ageDays) / HALF_LIFE_DAYS);

export function computeMastery(attempts: QuizAttempt[], now: number): TopicMastery[] {
    const map = new Map<
        string,
        {
            label: string;
            subject: string | null;
            wCorrect: number;
            wTotal: number;
            correct: number;
            total: number;
            last: number;
            attempts: number;
        }
    >();

    for (const attempt of attempts) {
        const time = Date.parse(attempt.date);
        if (Number.isNaN(time)) continue;
        const weight = weightFor((now - time) / DAY_MS);
        const subject = attempt.subject?.trim() || null;

        for (const [label, result] of Object.entries(attempt.topics)) {
            const key = `${(subject ?? "").toLowerCase()}|${label.trim().toLowerCase()}`;
            const cur = map.get(key) ?? {
                label: label.trim(),
                subject,
                wCorrect: 0,
                wTotal: 0,
                correct: 0,
                total: 0,
                last: 0,
                attempts: 0,
            };
            cur.wCorrect += weight * result.correct;
            cur.wTotal += weight * result.total;
            cur.correct += result.correct;
            cur.total += result.total;
            cur.last = Math.max(cur.last, time);
            cur.attempts += 1;
            map.set(key, cur);
        }
    }

    return Array.from(map.entries()).map(([key, v]) => ({
        key,
        label: v.label,
        subject: v.subject,
        mastery: v.wTotal > 0 ? Math.round((100 * v.wCorrect) / v.wTotal) : 0,
        correct: v.correct,
        total: v.total,
        attempts: v.attempts,
        lastPracticed: v.last,
        daysSince: Math.max(0, Math.floor((now - v.last) / DAY_MS)),
        confidence: v.total >= 8 ? "high" : v.total >= 3 ? "medium" : "low",
    }));
}

export type ReasonKind = "needs-work" | "review-soon" | "keep-fresh" | "more-practice" | "cards";

// Which sentence to show, and the numbers to put in it. Screens write the words themselves.
export type DetailKind = "morePractice" | "needsWork" | "reviewSoon" | "keepFresh" | "cards";
export type DetailVars = {
    count?: number;
    mastery?: number;
    correct?: string;
    total?: number;
    days?: number;
    struggling?: number;
};

export type Recommendation = {
    key: string;
    label: string;
    subject: string | null;
    source: "quiz" | "cards";
    deckId?: string;
    kind: ReasonKind;
    detail: string; // the English sentence, used by the planner
    detailKind: DetailKind;
    detailVars: DetailVars;
    score: number;
};

function quizRecommendations(topics: TopicMastery[]): Recommendation[] {
    const list: Recommendation[] = [];

    for (const topic of topics) {
        const { mastery, daysSince, total } = topic;
        const ago = daysSince === 0 ? "today" : `${plural(daysSince, "day")} ago`;
        const base = {
            key: `quiz:${topic.key}`,
            label: topic.label,
            subject: topic.subject,
            source: "quiz" as const,
        };

        if (total < 2) {
            list.push({
                ...base,
                kind: "more-practice",
                score: 20 + Math.min(daysSince, 30) / 3,
                detail: `Only ${plural(total, "question")} so far, so we can't tell yet how well you know it. Try a few more.`,
                detailKind: "morePractice",
                detailVars: { count: total },
            });
        } else if (mastery < NEEDS_WORK_BELOW) {
            list.push({
                ...base,
                kind: "needs-work",
                score: 100 + (NEEDS_WORK_BELOW - mastery) + Math.min(daysSince, 30) / 3,
                detail: `About ${mastery}% right recently (${fmt(topic.correct)} of ${total} overall). Last practiced ${ago}.`,
                detailKind: "needsWork",
                detailVars: { mastery, correct: fmt(topic.correct), total, days: daysSince },
            });
        } else if (mastery < REVIEW_BELOW && daysSince >= REVIEW_AFTER_DAYS) {
            list.push({
                ...base,
                kind: "review-soon",
                score: 50 + Math.min(daysSince, 40),
                detail: `${mastery}% and last practiced ${ago}. A quick review will lock it in.`,
                detailKind: "reviewSoon",
                detailVars: { mastery, days: daysSince },
            });
        } else if (mastery >= REVIEW_BELOW && daysSince >= KEEP_FRESH_AFTER_DAYS) {
            list.push({
                ...base,
                kind: "keep-fresh",
                score: 10 + Math.min(daysSince, 60) / 3,
                detail: `Strong at ${mastery}%, but last practiced ${ago}. A short quiz keeps it fresh.`,
                detailKind: "keepFresh",
                detailVars: { mastery, days: daysSince },
            });
        }
    }
    return list;
}

// Topics where some flashcards keep slipping rank between "needs work" and "review soon".
function cardRecommendations(topics: CardTopicStat[]): Recommendation[] {
    return topics.map((t) => ({
        key: `cards:${t.deckId}:${t.topic.toLowerCase()}`,
        label: t.topic,
        subject: null,
        source: "cards" as const,
        deckId: t.deckId,
        kind: "cards" as const,
        score: 80 + Math.min(t.struggling, 5) * 4,
        detail: `${t.struggling} of your ${plural(t.total, "flashcard")} on this topic keep coming back because you find them hard.`,
        detailKind: "cards" as const,
        detailVars: { total: t.total, struggling: t.struggling },
    }));
}

export type CardActivity = { topics: CardTopicStat[]; recentReviews: string[] };

export type StudyStatus = {
    recommendations: Recommendation[];
    hasHistory: boolean;
    studyDays: number;
    weeklyTarget: number;
    goal: { text: string; daysLeft: number } | null;
};

const localDate = (value: string) => {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d).getTime();
};

// `now` is the start of today as a timestamp.
export function buildStudyStatus(
    attempts: QuizAttempt[],
    profile: LearningProfile,
    cards: CardActivity,
    now: number,
    limit: number,
): StudyStatus {
    const recommendations = [
        ...quizRecommendations(computeMastery(attempts, now)),
        ...cardRecommendations(cards.topics),
    ]
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

    // A study day is any of the last 7 days with a quiz or a flashcard review.
    const days = new Set<string>();
    const from = now - 6 * DAY_MS;
    const addDay = (iso: string) => {
        const time = Date.parse(iso);
        if (Number.isNaN(time) || time < from || time >= now + DAY_MS) return;
        const d = new Date(time);
        days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    };
    attempts.forEach((a) => addDay(a.date));
    cards.recentReviews.forEach(addDay);

    let goal: StudyStatus["goal"] = null;
    for (const g of profile.goals) {
        if (g.done || !g.dueDate) continue;
        const daysLeft = Math.round((localDate(g.dueDate) - now) / DAY_MS);
        if (!goal || daysLeft < goal.daysLeft) goal = { text: g.text, daysLeft };
    }

    return {
        recommendations,
        hasHistory:
            attempts.length > 0 || cards.topics.length > 0 || cards.recentReviews.length > 0,
        studyDays: days.size,
        weeklyTarget: profile.weeklyDays,
        goal,
    };
}

// Quiz count and recent accuracy for each subject, keyed by the lower-case subject name.
export function subjectSummary(
    attempts: QuizAttempt[],
    now: number,
): Map<string, { quizzes: number; mastery: number }> {
    const acc = new Map<string, { quizzes: number; wCorrect: number; wTotal: number }>();

    for (const a of attempts) {
        const subject = a.subject?.trim().toLowerCase();
        const time = Date.parse(a.date);
        if (!subject || Number.isNaN(time) || a.total <= 0) continue;
        const weight = weightFor((now - time) / DAY_MS);
        const cur = acc.get(subject) ?? { quizzes: 0, wCorrect: 0, wTotal: 0 };
        cur.quizzes += 1;
        cur.wCorrect += weight * a.score;
        cur.wTotal += weight * a.total;
        acc.set(subject, cur);
    }

    const result = new Map<string, { quizzes: number; mastery: number }>();
    acc.forEach((v, key) => {
        result.set(key, {
            quizzes: v.quizzes,
            mastery: Math.round((100 * v.wCorrect) / v.wTotal),
        });
    });
    return result;
}