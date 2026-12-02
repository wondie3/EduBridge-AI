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