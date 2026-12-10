"use client";

import { useState, type ReactNode } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import Link from "next/link";
import DeleteAccount from "@/components/DeleteAccount";
import SignOutButton from "@/components/SignOutButton";
import { clearHistory, useQuizHistory } from "@/lib/history";
import { savePrefs, usePrefs, type Prefs, type TutorStyle } from "@/lib/prefs";
import { setTheme, useTheme, type ThemeChoice } from "@/lib/theme";

function Section({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{description}</p>
            <div className="mt-5 space-y-6">{children}</div>
        </section>
    );
}

function Segmented<T extends string | number>({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: T;
    options: { value: T; label: string; icon?: ReactNode }[];
    onChange: (v: T) => void;
}) {
    return (
        <div>
            <p className="text-sm font-medium text-slate-800">{label}</p>
            <div
                role="radiogroup"
                aria-label={label}
                className="mt-2 inline-flex flex-wrap gap-1 rounded-2xl bg-slate-100 p-1"
            >
                {options.map((o) => {
                    const active = o.value === value;
                    return (
                        <button
                            key={String(o.value)}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => onChange(o.value)}
                            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${active
                                ? "bg-surface text-indigo-700 shadow-sm"
                                : "text-slate-600 hover:text-slate-900"
                                }`}
                        >
                            {o.icon}
                            {o.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default function SettingsPanel() {
    const theme = useTheme();
    const prefs = usePrefs();
    const { attempts, ready } = useQuizHistory();
    const [exporting, setExporting] = useState(false);
    const [dataError, setDataError] = useState("");

    if (theme === null || prefs === null || !ready) {
        return <div className="h-96 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />;
    }

    const update = (patch: Partial<Prefs>) => savePrefs({ ...prefs, ...patch });

    async function handleExport() {
        setExporting(true);
        setDataError("");
        try {
            const res = await fetch("/api/account/export");
            const data = await res.json().catch(() => null);
            if (!res.ok || !data) {
                throw new Error(
                    typeof data?.error === "string" ? data.error : "Couldn't prepare your data.",
                );
            }
            const payload = { ...data, preferences: prefs };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "edubridge-data.json";
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch (e) {
            setDataError(e instanceof Error ? e.message : "Couldn't prepare your data.");
        } finally {
            setExporting(false);
        }
    }

    async function handleClear() {
        if (
            !window.confirm("Delete all your quiz history from your account? This can't be undone.")
        ) {
            return;
        }
        setDataError("");
        try {
            await clearHistory();
        } catch (e) {
            setDataError(e instanceof Error ? e.message : "Couldn't clear your quiz history.");
        }
    }

    return (
        <div className="space-y-6">
            <Section title="Appearance" description="Choose how EduBridge looks on this device.">
                <Segmented<ThemeChoice>
                    label="Theme"
                    value={theme}
                    onChange={setTheme}
                    options={[
                        { value: "light", label: "Light", icon: <Sun className="h-4 w-4" aria-hidden="true" /> },
                        { value: "dark", label: "Dark", icon: <Moon className="h-4 w-4" aria-hidden="true" /> },
                        {
                            value: "system",
                            label: "System",
                            icon: <Monitor className="h-4 w-4" aria-hidden="true" />,
                        },
                    ]}
                />
            </Section>

            <Section
                title="Study preferences"
                description="Defaults used by the Quiz Generator and the AI Tutor on this device."
            >
                <Segmented<5 | 8 | 10>
                    label="Default quiz length"
                    value={prefs.quizCount}
                    onChange={(quizCount) => update({ quizCount })}
                    options={[
                        { value: 5, label: "5 questions" },
                        { value: 8, label: "8 questions" },
                        { value: 10, label: "10 questions" },
                    ]}
                />
                <Segmented<TutorStyle>
                    label="Tutor reply length"
                    value={prefs.tutorStyle}
                    onChange={(tutorStyle) => update({ tutorStyle })}
                    options={[
                        { value: "concise", label: "Short" },
                        { value: "standard", label: "Standard" },
                        { value: "detailed", label: "Detailed" },
                    ]}
                />
            </Section>

            <Section
                title="Your data"
                description={`${attempts.length} quiz${attempts.length === 1 ? "" : "zes"} saved to your account. Download a copy of everything saved to your account, or clear your quiz history.`}
            >
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={handleExport}
                        disabled={exporting}
                        className="rounded-xl border border-slate-300 bg-surface px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {exporting ? "Preparing…" : "Download my data"}
                    </button>
                    <button
                        type="button"
                        onClick={handleClear}
                        disabled={attempts.length === 0}
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Clear quiz history
                    </button>
                </div>
                {dataError && (
                    <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {dataError}
                    </p>
                )}
            </Section>

            <Section title="Privacy" description="What happens to the things you paste and save.">
                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                    <li>
                        Text you paste or upload is sent to Google&apos;s Gemini AI to create notes, answers,
                        quizzes, and flashcards. Please don&apos;t paste private or sensitive information.
                    </li>
                    <li>
                        Saved to your account, where only you can read it: your quiz history, saved notes, the
                        text of files in your Library (not the original files), flashcard decks and your review
                        schedule, and your learning profile (subjects, goals, weekly target, and answer
                        language).
                    </li>
                    <li>
                        Kept only in this browser: your theme and study preferences, your AI Chat conversation,
                        and the ticks on your planner.
                    </li>
                    <li>
                        You can download everything saved to your account, or delete your account and all of
                        it, on this page.
                    </li>
                </ul>
                <p className="text-sm text-slate-700">
                    Read the full{" "}
                    <Link href="/privacy" className="font-medium text-indigo-700 hover:underline">
                        Privacy Policy
                    </Link>{" "}
                    and{" "}
                    <Link href="/terms" className="font-medium text-indigo-700 hover:underline">
                        Terms of Use
                    </Link>
                    .
                </p>
            </Section>

            <Section title="Account" description="Manage your session.">
                <div className="flex flex-wrap items-center gap-4">
                    <SignOutButton />
                </div>
            </Section>

            <DeleteAccount />
        </div>
    );
}