"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import LibraryManager from "@/components/LibraryManager";
import SavedNotesList from "@/components/SavedNotesList";

type Tab = "files" | "notes";

function Tabs() {
    const params = useSearchParams();
    const [tab, setTab] = useState<Tab>(params.get("tab") === "notes" ? "notes" : "files");

    const tabClass = (active: boolean) =>
        `rounded-xl px-5 py-2 text-sm font-medium transition-colors ${active ? "bg-surface text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
        }`;

    return (
        <div>
            <div
                role="tablist"
                aria-label="Library sections"
                className="inline-flex gap-1 rounded-2xl bg-slate-100 p-1"
            >
                <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "files"}
                    onClick={() => setTab("files")}
                    className={tabClass(tab === "files")}
                >
                    Files
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "notes"}
                    onClick={() => setTab("notes")}
                    className={tabClass(tab === "notes")}
                >
                    Saved notes
                </button>
            </div>

            <div className="mt-6" role="tabpanel">
                {tab === "files" ? <LibraryManager /> : <SavedNotesList />}
            </div>
        </div>
    );
}

export default function LibraryTabs() {
    return (
        <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />}>
            <Tabs />
        </Suspense>
    );
}