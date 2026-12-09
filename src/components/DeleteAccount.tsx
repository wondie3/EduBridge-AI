"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { resetFlashcardsCache } from "@/lib/flashcards-client";
import { resetHistoryCache } from "@/lib/history";
import { resetProfileCache } from "@/lib/profile-store";

// Removes what this browser stored (chat, preferences, planner ticks), but keeps the theme.
function clearBrowserData() {
    try {
        for (let i = window.localStorage.length - 1; i >= 0; i--) {
            const key = window.localStorage.key(i);
            if (key && key.startsWith("edubridge:") && !key.startsWith("edubridge:theme")) {
                window.localStorage.removeItem(key);
            }
        }
        window.sessionStorage.clear();
    } catch {
        // Storage can be blocked; nothing else to do.
    }
}

export default function DeleteAccount() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [text, setText] = useState("");
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState("");

    async function handleDelete() {
        setBusy(true);
        setError("");
        try {
            const res = await fetch("/api/account/delete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ confirm: text.trim() }),
            });
            const data = await res.json().catch(() => null);
            if (!res.ok) {
                throw new Error(
                    typeof data?.error === "string"
                        ? data.error
                        : "We couldn't delete your account. Please try again.",
                );
            }

            clearBrowserData();
            resetHistoryCache();
            resetProfileCache();
            resetFlashcardsCache();
            setDone(true);
            window.setTimeout(() => router.replace("/"), 2500);
        } catch (e) {
            setError(e instanceof Error ? e.message : "We couldn't delete your account.");
            setBusy(false);
        }
    }

    return (
        <section
            aria-labelledby="delete-account-heading"
            className="rounded-2xl border border-red-200 bg-surface p-6 shadow-sm"
        >
            <h2 id="delete-account-heading" className="text-lg font-semibold text-red-800">
                Delete my account
            </h2>

            {done ? (
                <p role="status" className="mt-3 text-sm text-slate-700">
                    Your account and all its data have been deleted. Taking you to the home page…
                </p>
            ) : !open ? (
                <>
                    <p className="mt-1 text-sm text-slate-600">
                        Permanently remove your account and everything saved in it.
                    </p>
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
                    >
                        Delete my account…
                    </button>
                </>
            ) : (
                <div className="mt-3 space-y-4">
                    <p className="text-sm text-slate-700">This will permanently delete:</p>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                        <li>Your quiz history, topic scores, and progress</li>
                        <li>Your saved notes and the files in your Library</li>
                        <li>Your flashcard decks and review schedule</li>
                        <li>Your profile, subjects, goals, and settings saved to your account</li>
                        <li>Your sign-in. You can make a brand-new account later with the same email.</li>
                    </ul>
                    <p className="text-sm font-medium text-red-800">
                        This can&apos;t be undone. Use Download my data first if you want a copy.
                    </p>

                    <div>
                        <label htmlFor="delete-confirm" className="block text-sm font-medium text-slate-800">
                            Type DELETE to confirm
                        </label>
                        <input
                            id="delete-confirm"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            autoComplete="off"
                            className="mt-2 w-full max-w-xs rounded-xl border border-slate-300 bg-surface p-3 text-sm text-slate-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
                        />
                    </div>

                    {error && (
                        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={busy || text.trim() !== "DELETE"}
                            className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {busy ? "Deleting…" : "Delete everything"}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false);
                                setText("");
                                setError("");
                            }}
                            disabled={busy}
                            className="rounded-xl border border-slate-300 bg-surface px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}