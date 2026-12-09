"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => { };
const getToday = () => new Date().setHours(0, 0, 0, 0);
const getServerToday = () => null;

// Today's date as a timestamp, or null while the page is still being built on the server.
export function useToday(): number | null {
    return useSyncExternalStore<number | null>(subscribe, getToday, getServerToday);
}