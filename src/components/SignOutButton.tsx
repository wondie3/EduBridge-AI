"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { resetHistoryCache } from "@/lib/history";
import { resetProfileCache } from "@/lib/profile-store";
import { resetFlashcardsCache } from "@/lib/flashcards-client";
import { useT } from "@/lib/i18n";

export default function SignOutButton() {
    const router = useRouter();
    const { t } = useT();

    async function handleSignOut() {
        await createClient().auth.signOut();
        resetHistoryCache();
        resetProfileCache();
        resetFlashcardsCache();
        router.replace("/");
        router.refresh();
    }

    return (
        <button
            onClick={handleSignOut}
            className="rounded-lg border border-slate-300 bg-surface px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
            {t("account.signOut")}
        </button>
    );
}