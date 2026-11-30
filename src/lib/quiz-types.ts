export type QuizQuestion = {
    question: string;
    options: string[]; // always 4
    optionNotes: string[]; // always 4, same order as options; "" for the correct one
    correctIndex: number; // 0-3
    explanation: string;
    topic: string; // short label, used later for Learning Insights
};

export type Quiz = {
    title: string;
    questions: QuizQuestion[];
};