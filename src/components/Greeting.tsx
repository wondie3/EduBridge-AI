"use client";

import { useSyncExternalStore } from "react";

function greetingFor(hour: number) {
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
}

const subscribe = () => () => { };

export default function Greeting({
    name,
    onDark = false,
}: {
    name: string;
    onDark?: boolean;
}) {
    // The server snapshot is a neutral word, so nothing reads the clock while pre-building.
    const greeting = useSyncExternalStore(
        subscribe,
        () => greetingFor(new Date().getHours()),
        () => "Welcome",
    );

    return (
        <>
            <p className={`text-sm font-medium ${onDark ? "text-white/85" : "text-indigo-700"}`}>
                {greeting}
            </p>
            <h1
                className={`mt-1 text-3xl font-bold tracking-tight sm:text-4xl ${onDark ? "text-white" : "text-slate-900"
                    }`}
            >
                {name || "Ready to study?"}
            </h1>
        </>
    );
}