"use client";

import { useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n";

type Part = "morning" | "afternoon" | "evening" | "welcome";

function partOfDay(hour: number): Part {
    if (hour < 12) return "morning";
    if (hour < 18) return "afternoon";
    return "evening";
}

const subscribe = () => () => { };

export default function Greeting({
    name,
    onDark = false,
}: {
    name: string;
    onDark?: boolean;
}) {
    const { t } = useT();
    // The server snapshot is a neutral word, so nothing reads the clock while pre-building.
    const part = useSyncExternalStore<Part>(
        subscribe,
        () => partOfDay(new Date().getHours()),
        () => "welcome",
    );

    return (
        <>
            <p className={`text-sm font-medium ${onDark ? "text-indigo-100" : "text-indigo-600"}`}>
                {t(`greeting.${part}`)}
            </p>
            <h1
                className={`mt-1 text-3xl font-bold tracking-tight sm:text-4xl ${onDark ? "text-white" : "text-slate-900"
                    }`}
            >
                {name || t("greeting.ready")}
            </h1>
        </>
    );
}