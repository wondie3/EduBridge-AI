import NotesGenerator from "@/components/NotesGenerator";
import TPageHeader from "@/components/TPageHeader";

export default function NotesPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
            <div className="no-print">
                <TPageHeader
                    eyebrow="page.notes.eyebrow"
                    title="page.notes.title"
                    description="page.notes.desc"
                />
            </div>
            <div className="mt-8">
                <NotesGenerator />
            </div>
        </main>
    );
}