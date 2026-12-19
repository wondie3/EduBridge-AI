"use client";

import { useEffect } from "react";
import { setLocale, useT } from "@/lib/i18n";

export default function LanguageSwitch() {
    const { t, locale } = useT();

    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    return (
        <button
            type="button"
            onClick={() => setLocale(locale === "am" ? "en" : "am")}
            aria-label={t("lang.switchTo")}
            title={t("lang.switchTo")}
            className="flex h-10 min-w-10 items-center justify-center rounded-xl border border-slate-200 bg-surface/70 px-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-surface"
        >
            {t("lang.short")}
        </button>
    );
}