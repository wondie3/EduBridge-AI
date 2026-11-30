"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Message = { type: "ok" | "error"; text: string };

export default function ProfileNameForm({ initialName }: { initialName: string }) {
    const router = useRouter();
    const [name, setName] = useState(initialName);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<Message | null>(null);

    const trimmed = name.trim();
    const changed = trimmed !== initialName.trim();

    async function handleSave() {
        if (!trimmed || trimmed.length > 60) {
            setMessage({ type: "error", text: "Please enter a name between 1 and 60 characters." });
            return;
        }
        setSaving(true);
        setMessage(null);
        const supabase = createClient();
        const { error } = await supabase.auth.updateUser({ data: { full_name: trimmed } });
        // Get a fresh session so the new name shows up everywhere right away.
        if (!error) await supabase.auth.refreshSession();
        setSaving(false);

        if (error) {
            setMessage({ type: "error", text: "Couldn't save your name. Please try again." });
            return;
        }
        setMessage({ type: "ok", text: "Saved." });
        router.refresh();
    }

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                handleSave();
            }}
        >
            <label htmlFor="display-name" className="block text-sm font-medium text-slate-800">
                Display name
            </label>
            <p className="mt-1 text-xs text-slate-500">Shown in your greeting and account menu.</p>
            <div className="mt-2 flex flex-wrap gap-3">
                <input
                    id="display-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={60}
                    autoComplete="name"
                    className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-surface p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <button
                    type="submit"
                    disabled={saving || !changed}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? "Saving…" : "Save"}
                </button>
            </div>
            {message && (
                <p
                    role={message.type === "error" ? "alert" : "status"}
                    className={`mt-3 rounded-xl p-3 text-sm ${message.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"
                        }`}
                >
                    {message.text}
                </p>
            )}
        </form>
    );
}