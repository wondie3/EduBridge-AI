export type SmartNotes = {
    title: string;
    summary: string;
    keyConcepts: { term: string; explanation: string }[];
    connections: { ideas: string; explanation: string }[];
    outline: { heading: string; points: string[] }[];
    reviewQuestions: { question: string; answer: string; sectionRef: string }[];
};