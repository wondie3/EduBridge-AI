// A short-lived message from one page to another, kept in this browser tab only.
const KEY = "edubridge:handoff";
const MAX_AGE_MS = 10 * 60 * 1000;
const MAX_MATERIAL = 40000;

export type Handoff = {
    material: string;
    label: string;
    question?: string;
};

export function setHandoff(handoff: Handoff) {
    try {
        const stored = {
            material: handoff.material.slice(0, MAX_MATERIAL),
            label: handoff.label.slice(0, 80),
            ...(handoff.question ? { question: handoff.question.slice(0, 2000) } : {}),
            createdAt: Date.now(),
        };
        window.sessionStorage.setItem(KEY, JSON.stringify(stored));
    } catch {
        // Storage can be blocked; the next page just opens without the material.
    }
}

// Reads the waiting message without removing it, so a page that re-runs its effect can still use it.
export function peekHandoff(): Handoff | null {
    try {
        const raw = window.sessionStorage.getItem(KEY);
        if (!raw) return null;

        const data: unknown = JSON.parse(raw);
        if (typeof data !== "object" || data === null) return null;
        const d = data as Record<string, unknown>;
        if (
            typeof d.material !== "string" ||
            typeof d.label !== "string" ||
            typeof d.createdAt !== "number"
        ) {
            return null;
        }
        if (Date.now() - d.createdAt > MAX_AGE_MS) {
            window.sessionStorage.removeItem(KEY);
            return null;
        }
        return {
            material: d.material,
            label: d.label,
            ...(typeof d.question === "string" ? { question: d.question } : {}),
        };
    } catch {
        return null;
    }
}

export function clearHandoff() {
    try {
        window.sessionStorage.removeItem(KEY);
    } catch {
        // ignore
    }
}