"use client";

import { useSyncExternalStore } from "react";
import type {
    CardState,
    CardTopicStat,
    DeckSummary,
    Flashcard,
    NewCard,
} from "@/lib/flashcards-types";
import { endOfDay } from "@/lib/srs";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, init);
    const data = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(
            typeof data?.error === "string" ? data.error : "Something went wrong. Please try again.",
        );
    }
    return data as T;
}

const json = (method: string, body: unknown): RequestInit => ({
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
});

const endOfToday = () => encodeURIComponent(new Date(endOfDay(Date.now())).toISOString());

// ---- The list of decks, shared by the Flashcards page and the dashboard reminder ----

type Snapshot = { decks: DeckSummary[]; ready: boolean; error: boolean };

const SERVER_SNAPSHOT: Snapshot = { decks: [], ready: false, error: false };
let snapshot: Snapshot = SERVER_SNAPSHOT;
let started = false;
const listeners = new Set<() => void>();

function publish(next: Snapshot) {
    snapshot = next;
    listeners.forEach((listener) => listener());
}

async function load() {
    try {
        const data = await request<{ decks: DeckSummary[] }>(
            `/api/flashcards/decks?dueBefore=${endOfToday()}`,
        );
        publish({ decks: data.decks, ready: true, error: false });
    } catch (err) {
        console.error("Decks load failed:", err instanceof Error ? err.message : err);
        publish({ decks: snapshot.decks, ready: true, error: true });
    }
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!started) {
        started = true;
        void load();
    }
    return () => {
        listeners.delete(listener);
    };
}

export function useDecks(): Snapshot {
    return useSyncExternalStore(subscribe, () => snapshot, () => SERVER_SNAPSHOT);
}

// ---- Flashcard progress, used by "What to study next" ----

type StatsSnapshot = {
    topics: CardTopicStat[];
    recentReviews: string[];
    dueAts: string[];
    ready: boolean;
};

const SERVER_STATS: StatsSnapshot = { topics: [], recentReviews: [], dueAts: [], ready: false };
let stats: StatsSnapshot = SERVER_STATS;
let statsStarted = false;
const statsListeners = new Set<() => void>();

function publishStats(next: StatsSnapshot) {
    stats = next;
    statsListeners.forEach((listener) => listener());
}

async function loadStats() {
    try {
        const data = await request<{
            topics: CardTopicStat[];
            recentReviews: string[];
            dueAts?: string[];
        }>("/api/flashcards/stats");
        publishStats({
            topics: data.topics,
            recentReviews: data.recentReviews,
            dueAts: data.dueAts ?? [],
            ready: true,
        });
    } catch (err) {
        // The recommendations simply leave flashcards out if this fails.
        console.error("Card stats load failed:", err instanceof Error ? err.message : err);
        publishStats({ ...stats, ready: true });
    }
}

function subscribeStats(listener: () => void) {
    statsListeners.add(listener);
    if (!statsStarted) {
        statsStarted = true;
        void loadStats();
    }
    return () => {
        statsListeners.delete(listener);
    };
}

export function useCardStats(): StatsSnapshot {
    return useSyncExternalStore(subscribeStats, () => stats, () => SERVER_STATS);
}

export function refreshDecks(): Promise<void> {
    started = true;
    if (statsStarted) void loadStats();
    return load();
}

// Call when someone signs out, so the next person on this browser never sees these decks.
export function resetFlashcardsCache() {
    started = false;
    statsStarted = false;
    publish(SERVER_SNAPSHOT);
    publishStats(SERVER_STATS);
}

// ---- Requests ----

export function generateCards(material: string, count: number) {
    return request<{ title: string; cards: NewCard[]; notice?: string }>(
        "/api/flashcards/generate",
        json("POST", { material, count }),
    );
}

export async function createDeck(title: string, cards: NewCard[]): Promise<string> {
    const data = await request<{ id: string }>("/api/flashcards/decks", json("POST", { title, cards }));
    void refreshDecks();
    return data.id;
}

export function fetchDeck(id: string) {
    return request<{ deck: { id: string; title: string }; cards: Flashcard[] }>(
        `/api/flashcards/decks/${id}`,
    );
}

export async function deleteDeck(id: string): Promise<void> {
    await request(`/api/flashcards/decks/${id}`, { method: "DELETE" });
    await refreshDecks();
}

export function fetchDueCards() {
    return request<{ cards: Flashcard[] }>(`/api/flashcards/due?dueBefore=${endOfToday()}&limit=20`);
}

export function saveCardState(id: string, state: CardState) {
    return request<{ card: Flashcard }>(`/api/flashcards/cards/${id}`, json("PATCH", { state }));
}

export async function editCard(
    id: string,
    patch: { front: string; back: string; topic: string },
): Promise<Flashcard> {
    const data = await request<{ card: Flashcard }>(`/api/flashcards/cards/${id}`, json("PATCH", patch));
    return data.card;
}

export async function removeCard(id: string): Promise<void> {
    await request(`/api/flashcards/cards/${id}`, { method: "DELETE" });
    void refreshDecks();
}