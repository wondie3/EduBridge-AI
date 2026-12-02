export type NotesMode = "short" | "detailed" | "exam";

export const NOTES_MODES: { value: NotesMode; label: string; hint: string }[] = [
    { value: "short", label: "Short", hint: "A quick overview" },
    { value: "detailed", label: "Detailed", hint: "Complete study notes" },
    { value: "exam", label: "Exam-focused", hint: "Revision priorities, formulas, common mix-ups" },
];

export const isNotesMode = (v: unknown): v is NotesMode =>
    v === "short" || v === "detailed" || v === "exam";

export type SectionKey =
    | "summary"
    | "examFocus"
    | "keyConcepts"
    | "formulas"
    | "connections"
    | "outline"
    | "reviewQuestions";

export const SECTION_KEYS: SectionKey[] = [
    "summary",
    "examFocus",
    "keyConcepts",
    "formulas",
    "connections",
    "outline",
    "reviewQuestions",
];

export const isSectionKey = (v: unknown): v is SectionKey =>
    SECTION_KEYS.includes(v as SectionKey);

export const SECTION_LABELS: Record<SectionKey, string> = {
    summary: "Summary",
    examFocus: "What to revise first",
    keyConcepts: "Key concepts",
    formulas: "Formulas",
    connections: "How ideas connect",
    outline: "Outline",
    reviewQuestions: "Review questions",
};