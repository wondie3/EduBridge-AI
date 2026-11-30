"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function WaitlistButton({ joined }: { joined: boolean }) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function setWaitlist(value: boolean) {
        setBusy(true);
        setError("");
        const supabase = createClient();
        const { error } = await supabase.auth.updateUser({ data: { pro_waitlist: value } });
        if (!error) await supabase.auth.refreshSession();
        setBusy(false);
        if (error) {
            setError("Couldn't update the waitlist. Please try again.");
            return;
        }
        router.refresh();
    }

    return (
        <div>
            {joined ? (
                <div className="flex flex-wrap items-center gap-3">
                    <p className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
                        You&apos;re on the waitlist
                    </p>
                    <button
                        type="button"
                        onClick={() => setWaitlist(false)}
                        disabled={busy}
                        className="text-sm font-medium text-slate-600 hover:underline disabled:opacity-50"
                    >
                        Leave
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setWaitlist(true)}
                    disabled={busy}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {busy ? "Saving…" : "Join the waitlist"}
                </button>
            )}
            {error && (
                <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}
        </div>
    );
}