"use client";

import { Moon, Sun } from "lucide-react";
import { useT } from "@/lib/i18n";
import { setTheme, useIsDark } from "@/lib/theme";

export default function ThemeToggle() {
    const isDark = useIsDark();
    const { t } = useT();

    if (isDark === null) {
        return <div className="h-10 w-10" aria-hidden="true" />;
    }

    const label = isDark ? t("theme.toLight") : t("theme.toDark");

    return (
        <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={label}
            title={label}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-surface/70 text-slate-700 transition-colors hover:bg-surface"
        >
            {isDark ? (
                <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
                <Moon className="h-5 w-5" aria-hidden="true" />
            )}
        </button>
    );
}