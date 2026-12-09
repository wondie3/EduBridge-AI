import { Suspense } from "react";
import DeckView from "@/components/DeckView";

async function Deck({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return <DeckView id={id} />;
}

export default function DeckPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <Suspense
                fallback={<div className="h-64 animate-pulse rounded-3xl bg-slate-100" aria-hidden="true" />}
            >
                <Deck params={params} />
            </Suspense>
        </main>
    );
}