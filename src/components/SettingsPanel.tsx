"use client";

import type { ReactNode } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { setTheme, useTheme, type ThemeChoice } from "@/lib/theme";
import { savePrefs, usePrefs, type Prefs, type TutorStyle } from "@/lib/prefs";
import { clearHistory, useQuizHistory } from "@/lib/history";
import SignOutButton from "@/components/SignOutButton";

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

    if (theme === null || prefs === null || !ready) {
        return <div className="h-96 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />;
    }

    const update = (patch: Partial<Prefs>) => savePrefs({ ...prefs, ...patch });

    const handleExport = () => {
        const payload = {
            exportedAt: new Date().toISOString(),
            preferences: prefs,
            quizHistory: attempts,
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "edubridge-data.json";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    };

    const handleClear = () => {
        if (window.confirm("Clear all quiz history from your account? This can't be undone.")) {
            clearHistory().catch(() =>
                window.alert("Couldn't clear your history. Please try again."),
            );
        }
    };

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
                description={`${attempts.length} quiz${attempts.length === 1 ? "" : "zes"} saved to your account.`}
            >
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={handleExport}
                        className="rounded-xl border border-slate-300 bg-surface px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                    >
                        Download my data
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
            </Section>

            <Section title="Privacy" description="What happens to the things you paste.">
                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                    <li>
                        Text you paste is sent to Google&apos;s Gemini AI to create notes, answers, and
                        quizzes. Please don&apos;t paste private or sensitive information.
                    </li>
                    <li>
                        Your quiz history is saved to your account. Your preferences (theme, quiz length, tutor settings) stay in this browser.
                    </li>
                    <li>
                        Files you save to your Library are stored in your account (as extracted text, not the
                        original file) until you delete them. Uploaded files are read by our server, and the
                        text is sent to Gemini only when you run a tool.
                    </li>
                    <li>
                        Your AI Chat conversation is saved in this browser until you start a new chat. Each
                        message is sent to Gemini to get a reply.
                    </li>
                </ul>
            </Section>

            <Section title="Account" description="Manage your session.">
                <div className="flex flex-wrap items-center gap-4">
                    <SignOutButton />
                    <p className="text-xs text-slate-500">
                        Deleting your account from inside the app isn&apos;t available yet.
                    </p>
                </div>
            </Section>
        </div>
    );
}