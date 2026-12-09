export type Goal = {
    id: string;
    text: string;
    dueDate: string | null; // YYYY-MM-DD
    done: boolean;
};

// What language the AI writes its answers in.
export type Language = "auto" | "en" | "am";

export const LANGUAGES: { value: Language; label: string; hint: string }[] = [
    {
        value: "auto",
        label: "Match my material",
        hint: "Answers use the language of your material or your question.",
    },
    {
        value: "en",
        label: "English",
        hint: "Answers are in English, even if your material is in another language.",
    },
    {
        value: "am",
        label: "አማርኛ (Amharic)",
        hint: "Answers are in Amharic. Technical terms and formulas stay in English.",
    },
];

export const isLanguage = (v: unknown): v is Language => v === "auto" || v === "en" || v === "am";

export type LearningProfile = {
    subjects: string[];
    goals: Goal[];
    weeklyDays: number;
    language: Language;
};

export const DEFAULT_PROFILE: LearningProfile = {
    subjects: [],
    goals: [],
    weeklyDays: 3,
    language: "auto",
};

export const MAX_SUBJECTS = 12;
export const MAX_SUBJECT_CHARS = 60;
export const MAX_GOALS = 10;
export const MAX_GOAL_CHARS = 120;

const isRecord = (v: unknown): v is Record<string, unknown> =>
    typeof v === "object" && v !== null;

const isDateString = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

// Checks a profile from the browser or the database and returns a clean copy, or null if it is invalid.
export function parseProfile(value: unknown): LearningProfile | null {
    if (!isRecord(value)) return null;
    const { subjects: rawSubjects, goals: rawGoals, weeklyDays } = value;

    if (!Array.isArray(rawSubjects) || !Array.isArray(rawGoals)) return null;
    if (
        typeof weeklyDays !== "number" ||
        !Number.isInteger(weeklyDays) ||
        weeklyDays < 1 ||
        weeklyDays > 7
    ) {
        return null;
    }

    const subjects: string[] = [];
    for (const s of rawSubjects) {
        if (typeof s !== "string") return null;
        const name = s.trim().slice(0, MAX_SUBJECT_CHARS);
        if (name && !subjects.some((x) => x.toLowerCase() === name.toLowerCase())) {
            subjects.push(name);
        }
    }
    if (subjects.length > MAX_SUBJECTS) return null;

    const goals: Goal[] = [];
    for (const g of rawGoals) {
        if (!isRecord(g)) return null;
        const { id, text, dueDate, done } = g;
        if (typeof id !== "string" || id.length < 1 || id.length > 60) return null;
        if (typeof text !== "string" || typeof done !== "boolean") return null;

        const due = dueDate === undefined || dueDate === null || dueDate === "" ? null : dueDate;
        if (due !== null && !(typeof due === "string" && isDateString(due))) return null;

        const clean = text.trim().slice(0, MAX_GOAL_CHARS);
        if (!clean) continue;
        goals.push({ id, text: clean, dueDate: due, done });
    }
    if (goals.length > MAX_GOALS) return null;

    // Older saved profiles have no language yet, so they default to "auto".
    const language = isLanguage(value.language) ? value.language : "auto";

    return { subjects, goals, weeklyDays, language };
}