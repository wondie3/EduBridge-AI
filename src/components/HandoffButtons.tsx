"use client";

import { useRouter } from "next/navigation";
import { MAX_TEXT_CHARS } from "@/lib/files";
import { useT } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/en";
import { setHandoff } from "@/lib/handoff";

// Shorter answers (greetings, one-liners) are not enough to make notes or a quiz from.
const MIN_HANDOFF_CHARS = 200;

const TARGETS: { href: string; labelKey: MessageKey }[] = [
    { href: "/notes", labelKey: "handoff.notes" },
    { href: "/quiz", labelKey: "handoff.quiz" },
    { href: "/flashcards", labelKey: "handoff.flashcards" },
    { href: "/tutor", labelKey: "handoff.tutor" },
];

export default function HandoffButtons({ text }: { text: string }) {
    const router = useRouter();
    const { t } = useT();
    const material = text.trim().slice(0, MAX_TEXT_CHARS);

    if (material.length < MIN_HANDOFF_CHARS) return null;

    return (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
            <span className="w-full text-xs text-slate-500 sm:w-auto">{t("handoff.label")}</span>
            {TARGETS.map((target) => (
                <button
                    key={target.href}
                    type="button"
                    onClick={() => {
                        setHandoff({ material, label: "AI Chat answer" });
                        router.push(target.href);
                    }}
                    className="rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-200"
                >
                    {t(target.labelKey)}
                </button>
            ))}
        </div>
    );
}