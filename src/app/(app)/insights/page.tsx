import InsightsDashboard from "@/components/InsightsDashboard";
import LegacyHistoryBanner from "@/components/LegacyHistoryBanner";
import StudyNext from "@/components/StudyNext";

export default function InsightsPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
            <p className="text-sm font-medium text-indigo-700">Learning Insights</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                See what you know and what to review
            </h1>
            <p className="mt-3 text-slate-600">
                Built from your quiz results, so you can spend your study time where it counts.
            </p>
            <div className="mt-8">
                <StudyNext limit={6} hideWhenEmpty />
            </div>
            <div className="mt-8">
                <LegacyHistoryBanner />
                <InsightsDashboard />
            </div>
        </main>
    );
}