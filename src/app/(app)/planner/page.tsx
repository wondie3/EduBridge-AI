import PageHeader from "@/components/PageHeader";
import StudyPlanner from "@/components/StudyPlanner";

export default function PlannerPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <PageHeader
                eyebrow="Planner"
                title="Your week"
                description="A simple plan built from your goals, the flashcards that are due, and the topics that need the most work."
            />
            <div className="mt-8">
                <StudyPlanner />
            </div>
        </main>
    );
}