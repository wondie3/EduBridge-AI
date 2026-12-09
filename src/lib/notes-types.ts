import type { NotesMode } from "@/lib/notes-modes";

export type SmartNotes = {
    title: string;
    summary: string;
    outline: { heading: string; source: string; points: string[] }[];
    keyConcepts: { term: string; explanation: string; source: string }[];
    formulas: { name: string; formula: string; meaning: string; source: string }[];
    connections: { ideas: string; explanation: string }[];
    examFocus: { topic: string; why: string; source: string }[];
    reviewQuestions: { question: string; answer: string; sectionRef: string }[];
};

export const MAX_SAVED_NOTES = 100;

export type SavedNoteMeta = {
    id: string;
    title: string;
    mode: NotesMode;
    subject: string | null;
    createdAt: string;
    updatedAt: string;
};

export type SavedNote = SavedNoteMeta & { content: SmartNotes };