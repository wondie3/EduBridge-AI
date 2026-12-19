import type { MessageKey } from "@/lib/i18n/en";

export type NotesMode = "short" | "detailed" | "exam";

export const NOTES_MODES: {
    value: NotesMode;
    label: string;
    hint: string;
    labelKey: MessageKey;
    hintKey: MessageKey;
}[] = [
        {
            value: "short",
            label: "Short",
            hint: "A quick overview",
            labelKey: "notes.mode.short",
            hintKey: "notes.mode.short.hint",
        },
        {
            value: "detailed",
            label: "Detailed",
            hint: "Complete study notes",
            labelKey: "notes.mode.detailed",
            hintKey: "notes.mode.detailed.hint",
        },
        {
            value: "exam",
            label: "Exam-focused",
            hint: "Revision priorities, formulas, common mix-ups",
            labelKey: "notes.mode.exam",
            hintKey: "notes.mode.exam.hint",
        },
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

export const SECTION_LABEL_KEYS: Record<SectionKey, MessageKey> = {
    summary: "nv.section.summary",
    examFocus: "nv.section.examFocus",
    keyConcepts: "nv.section.keyConcepts",
    formulas: "nv.section.formulas",
    connections: "nv.section.connections",
    outline: "nv.section.outline",
    reviewQuestions: "nv.section.reviewQuestions",
};