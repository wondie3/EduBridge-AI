"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Monitor, Moon, Sun } from "lucide-react";
import DeleteAccount from "@/components/DeleteAccount";
import SignOutButton from "@/components/SignOutButton";
import { clearHistory, useQuizHistory } from "@/lib/history";
import { setLocale, useT, type Locale } from "@/lib/i18n";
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
    const { t, tn, locale } = useT();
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
                throw new Error(typeof data?.error === "string" ? data.error : t("settings.dataFailed"));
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
            setDataError(e instanceof Error ? e.message : t("settings.dataFailed"));
        } finally {
            setExporting(false);
        }
    }

    async function handleClear() {
        if (!window.confirm(t("settings.clearConfirm"))) return;
        setDataError("");
        try {
            await clearHistory();
        } catch (e) {
            setDataError(e instanceof Error ? e.message : t("settings.clearFailed"));
        }
    }

    return (
        <div className="space-y-6">
            <Section title={t("settings.appearance")} description={t("settings.appearanceDesc")}>
                <Segmented<ThemeChoice>
                    label={t("settings.theme")}
                    value={theme}
                    onChange={setTheme}
                    options={[
                        {
                            value: "light",
                            label: t("settings.light"),
                            icon: <Sun className="h-4 w-4" aria-hidden="true" />,
                        },
                        {
                            value: "dark",
                            label: t("settings.dark"),
                            icon: <Moon className="h-4 w-4" aria-hidden="true" />,
                        },
                        {
                            value: "system",
                            label: t("settings.system"),
                            icon: <Monitor className="h-4 w-4" aria-hidden="true" />,
                        },
                    ]}
                />
                <Segmented<Locale>
                    label={t("settings.appLanguage")}
                    value={locale}
                    onChange={setLocale}
                    options={[
                        { value: "en", label: "English" },
                        { value: "am", label: "አማርኛ" },
                    ]}
                />
            </Section>

            <Section title={t("settings.study")} description={t("settings.studyDesc")}>
                <Segmented<5 | 8 | 10>
                    label={t("settings.quizLength")}
                    value={prefs.quizCount}
                    onChange={(quizCount) => update({ quizCount })}
                    options={[
                        { value: 5, label: t("settings.questions", { n: 5 }) },
                        { value: 8, label: t("settings.questions", { n: 8 }) },
                        { value: 10, label: t("settings.questions", { n: 10 }) },
                    ]}
                />
                <Segmented<TutorStyle>
                    label={t("settings.tutorLength")}
                    value={prefs.tutorStyle}
                    onChange={(tutorStyle) => update({ tutorStyle })}
                    options={[
                        { value: "concise", label: t("settings.short") },
                        { value: "standard", label: t("settings.standard") },
                        { value: "detailed", label: t("settings.detailed") },
                    ]}
                />
            </Section>

            <Section title={t("settings.data")} description={tn("settings.dataDesc", attempts.length)}>
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={handleExport}
                        disabled={exporting}
                        className="rounded-xl border border-slate-300 bg-surface px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {exporting ? t("settings.preparing") : t("settings.download")}
                    </button>
                    <button
                        type="button"
                        onClick={handleClear}
                        disabled={attempts.length === 0}
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {t("settings.clear")}
                    </button>
                </div>
                {dataError && (
                    <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {dataError}
                    </p>
                )}
            </Section>

            <Section title={t("settings.privacy")} description={t("settings.privacyDesc")}>
                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                    <li>{t("settings.privacy1")}</li>
                    <li>{t("settings.privacy2")}</li>
                    <li>{t("settings.privacy3")}</li>
                    <li>{t("settings.privacy4")}</li>
                </ul>
                <p className="text-sm text-slate-700">
                    {t("settings.legalLead")}{" "}
                    <Link href="/privacy" className="font-medium text-indigo-700 hover:underline">
                        {t("settings.privacyPolicy")}
                    </Link>
                    {" · "}
                    <Link href="/terms" className="font-medium text-indigo-700 hover:underline">
                        {t("settings.terms")}
                    </Link>
                </p>
            </Section>

            <Section title={t("settings.account")} description={t("settings.accountDesc")}>
                <div className="flex flex-wrap items-center gap-4">
                    <SignOutButton />
                </div>
            </Section>

            <DeleteAccount />
        </div>
    );
}