"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_PROFILE, parseProfile, type LearningProfile } from "@/lib/learning-profile";

type Snapshot = { profile: LearningProfile; ready: boolean; error: boolean };

const SERVER_SNAPSHOT: Snapshot = { profile: DEFAULT_PROFILE, ready: false, error: false };
let snapshot: Snapshot = SERVER_SNAPSHOT;
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function publish(next: Snapshot) {
    snapshot = next;
    listeners.forEach((listener) => listener());
}

async function fetchProfile(): Promise<LearningProfile> {
    const res = await fetch("/api/learning-profile");
    if (!res.ok) throw new Error("Couldn't load your profile.");
    const data = (await res.json()) as { profile: unknown };
    return parseProfile(data.profile) ?? DEFAULT_PROFILE;
}

function ensureLoaded() {
    if (loadPromise) return;
    loadPromise = fetchProfile().then(
        (profile) => publish({ profile, ready: true, error: false }),
        (err) => {
            console.error("Profile load failed:", err instanceof Error ? err.message : err);
            publish({ profile: DEFAULT_PROFILE, ready: true, error: true });
            loadPromise = null; // try again the next time a page asks for it
        },
    );
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    ensureLoaded();
    return () => {
        listeners.delete(listener);
    };
}

export function useLearningProfile(): Snapshot {
    return useSyncExternalStore(subscribe, () => snapshot, () => SERVER_SNAPSHOT);
}

export async function saveLearningProfile(next: LearningProfile): Promise<LearningProfile> {
    const res = await fetch("/api/learning-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: next }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(typeof data?.error === "string" ? data.error : "Couldn't save your profile.");
    }
    const saved = parseProfile(data?.profile) ?? next;
    publish({ profile: saved, ready: true, error: false });
    return saved;
}

export function retryProfile() {
    loadPromise = null;
    publish({ profile: DEFAULT_PROFILE, ready: false, error: false });
    ensureLoaded();
}

// Call when someone signs out, so the next person on this browser never sees their profile.
export function resetProfileCache() {
    loadPromise = null;
    publish(SERVER_SNAPSHOT);
}