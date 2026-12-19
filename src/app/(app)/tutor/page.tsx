import TutorChat from "@/components/TutorChat";
import TPageHeader from "@/components/TPageHeader";

export default function TutorPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
            <TPageHeader
                eyebrow="page.tutor.eyebrow"
                title="page.tutor.title"
                description="page.tutor.desc"
            />
            <div className="mt-8">
                <TutorChat />
            </div>
        </main>
    );
}