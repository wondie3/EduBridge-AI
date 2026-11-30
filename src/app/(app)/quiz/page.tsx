import QuizGenerator from "@/components/QuizGenerator";

export default function QuizPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
            <p className="text-sm font-medium text-indigo-700">Quiz Generator</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                Practice with a quiz from your material
            </h1>
            <p className="mt-3 text-slate-600">
                Paste what you&apos;re studying, pick how many questions you want, and check your
                answers with an explanation for each one.
            </p>
            <div className="mt-8">
                <QuizGenerator />
            </div>
        </main>
    );
}