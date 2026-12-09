import { Suspense } from "react";
import PageHeader from "@/components/PageHeader";
import ProfileCard from "@/components/ProfileCard";
import ProfileStats from "@/components/ProfileStats";
import LearningProfileEditor from "@/components/LearningProfileEditor";

export default function ProfilePage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <PageHeader
                eyebrow="Profile"
                title="Your profile"
                description="Your account details and a summary of your study activity."
            />

            <div className="mt-8 space-y-10">
                <Suspense
                    fallback={<div className="h-72 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />}
                >
                    <ProfileCard />
                </Suspense>
                <LearningProfileEditor />

                <section aria-labelledby="study-data-heading">
                    <h2 id="study-data-heading" className="mb-4 text-lg font-semibold text-slate-900">
                        Your study data
                    </h2>
                    <ProfileStats />
                </section>
            </div>
        </main>
    );
}