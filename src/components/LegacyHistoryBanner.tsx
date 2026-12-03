"use client";

import { useState } from "react";
import {
    discardLegacyHistory,
    importLegacyHistory,
    useLegacyHistoryCount,
} from "@/lib/history";

export default function LegacyHistoryBanner() {
    const count = useLegacyHistoryCount();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    if (!count) return null;

    async function handleAdd() {
        setBusy(true);
        setError("");
        try {
            await importLegacyHistory();
        } catch {
            setError("Couldn't add them right now. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    function handleDiscard() {
        if (window.confirm("Discard these results from this device? This can't be undone.")) {
            discardLegacyHistory();
        }
    }

    return (
        <section
            aria-label="Quiz history on this device"
            className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4"
        >
            <p className="text-sm text-amber-900">
                We found <span className="font-semibold">{count}</span> quiz result{count === 1 ? "" : "s"}{" "}
                saved on this device from before history was saved to accounts. Are they yours? If you
                share this computer, only add them if they are.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={handleAdd}
                    disabled={busy}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {busy ? "Adding…" : "Add to my account"}
                </button>
                <button
                    type="button"
                    onClick={handleDiscard}
                    disabled={busy}
                    className="rounded-xl border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60"
                >
                    No, discard them
                </button>
            </div>
            {error && (
                <p role="alert" className="mt-3 text-sm text-red-700">
                    {error}
                </p>
            )}
        </section>
    );
}