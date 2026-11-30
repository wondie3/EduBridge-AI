"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
    const router = useRouter();

    async function handleSignOut() {
        await createClient().auth.signOut();
        router.replace("/");
        router.refresh();
    }

    return (
        <button
            onClick={handleSignOut}
            className="rounded-lg border border-slate-300 bg-surface px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
            Sign out
        </button>
    );
}