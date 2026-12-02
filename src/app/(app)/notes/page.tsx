import NotesGenerator from "@/components/NotesGenerator";

export default function NotesPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
            <div className="no-print">
                <p className="text-sm font-medium text-indigo-700">Smart Notes</p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
                    Turn your material into clear notes
                </h1>
                <p className="mt-3 text-slate-600">
                    Paste or upload what you&apos;re studying and choose a style. You get a summary, key
                    concepts, formulas, an outline, and review questions, and you can regenerate any
                    section on its own.
                </p>
            </div>
            <div className="mt-8">
                <NotesGenerator />
            </div>
        </main>
    );
}