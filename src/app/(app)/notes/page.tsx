import NotesGenerator from "@/components/NotesGenerator";

export default function NotesPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
            <p className="text-sm font-medium text-indigo-700">Smart Notes</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                Turn your material into clear notes
            </h1>
            <p className="mt-3 text-slate-600">
                Paste what you&apos;re studying and get a summary, key concepts, an outline, and
                review questions.
            </p>
            <div className="mt-8">
                <NotesGenerator />
            </div>
        </main>
    );
}