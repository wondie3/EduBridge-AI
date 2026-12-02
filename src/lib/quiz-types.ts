export type QuestionType = "mcq" | "truefalse" | "fillblank" | "short";
export type Difficulty = "easy" | "medium" | "hard";
export type DifficultyChoice = Difficulty | "mixed";

type Base = {
    question: string;
    explanation: string;
    topic: string; // short label, used for Learning Insights
    difficulty: Difficulty;
};

export type McqQuestion = Base & {
    type: "mcq";
    options: string[]; // always 4
    optionNotes: string[]; // always 4, same order as options; "" for the correct one
    correctIndex: number; // 0-3
};

export type TrueFalseQuestion = Base & {
    type: "truefalse";
    correctIndex: 0 | 1; // 0 = True, 1 = False
};

export type FillBlankQuestion = Base & {
    type: "fillblank";
    acceptedAnswers: string[];
};

export type ShortQuestion = Base & {
    type: "short";
    modelAnswer: string;
    keyPoints: string[];
};

export type QuizQuestion =
    | McqQuestion
    | TrueFalseQuestion
    | FillBlankQuestion
    | ShortQuestion;

export type Quiz = {
    title: string;
    questions: QuizQuestion[];
};

export const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
    { value: "mcq", label: "Multiple choice" },
    { value: "truefalse", label: "True / false" },
    { value: "fillblank", label: "Fill in the blank" },
    { value: "short", label: "Short answer" },
];

// Used to work out the timer for timed quizzes.
export const SECONDS_PER_QUESTION: Record<QuestionType, number> = {
    mcq: 60,
    truefalse: 30,
    fillblank: 60,
    short: 150,
};