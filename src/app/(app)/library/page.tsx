import PageHeader from "@/components/PageHeader";
import LibraryTabs from "@/components/LibraryTabs";

export default function LibraryPage() {
    return (
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <PageHeader
                eyebrow="Library"
                title="Your library"
                description="Your study files and saved notes, ready to use in Smart Notes, the AI Tutor, and Quizzes."
            />
            <div className="mt-8">
                <LibraryTabs />
            </div>
        </main>
    );
}