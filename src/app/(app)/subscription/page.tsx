import { Suspense } from "react";
import PageHeader from "@/components/PageHeader";
import Plans from "@/components/Plans";

export default function SubscriptionPage() {
    return (
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <PageHeader
                eyebrow="Subscription"
                title="Your plan"
                description="See what your current plan includes and what's planned next."
            />

            <div className="mt-8">
                <Suspense
                    fallback={<div className="h-80 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />}
                >
                    <Plans />
                </Suspense>
                <p className="mt-6 text-xs text-slate-500">
                    Planned features aren&apos;t promises: they&apos;re what we&apos;re working toward, and
                    details can change.
                </p>
            </div>
        </main>
    );
}