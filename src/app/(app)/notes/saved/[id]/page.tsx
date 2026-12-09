import { Suspense } from "react";
import SavedNoteViewer from "@/components/SavedNoteViewer";

async function Viewer({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return <SavedNoteViewer id={id} />;
}

export default function SavedNotePage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <Suspense
                fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />}
            >
                <Viewer params={params} />
            </Suspense>
        </main>
    );
}