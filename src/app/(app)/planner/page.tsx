import TPageHeader from "@/components/TPageHeader";
import StudyPlanner from "@/components/StudyPlanner";

export default function PlannerPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <TPageHeader
                eyebrow="page.planner.eyebrow"
                title="page.planner.title"
                description="page.planner.desc"
            />
            <div className="mt-8">
                <StudyPlanner />
            </div>
        </main>
    );
}