import TutorChat from "@/components/TutorChat";

export default function TutorPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
            <p className="text-sm font-medium text-indigo-700">AI Study Tutor</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                Ask questions about your material
            </h1>
            <p className="mt-3 text-slate-600">
                Paste what you&apos;re studying, then ask anything. Your tutor answers from your
                material and tells you when something isn&apos;t covered.
            </p>
            <div className="mt-8">
                <TutorChat />
            </div>
        </main>
    );
}