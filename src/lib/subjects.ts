import { MAX_SUBJECT_CHARS } from "@/lib/learning-profile";

export const NO_SUBJECT = "__none__";

// A subject sent from the browser: trimmed, or null when empty.
export function clipSubject(value: unknown): string | null {
    if (typeof value !== "string") return null;
    const subject = value.trim().slice(0, MAX_SUBJECT_CHARS);
    return subject || null;
}

// Does an item belong in the current subject filter? "" means all, NO_SUBJECT means untagged.
export function matchesSubject(subject: string | null, filter: string): boolean {
    if (filter === "") return true;
    if (filter === NO_SUBJECT) return !subject;
    return subject?.toLowerCase() === filter.toLowerCase();
}

// Every subject worth offering in a filter: the profile's, plus any already used by items.
export function subjectOptions(
    profileSubjects: string[],
    items: { subject: string | null }[],
): string[] {
    const seen = new Map<string, string>();
    for (const s of [...profileSubjects, ...items.map((item) => item.subject ?? "")]) {
        const name = s.trim();
        if (name && !seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name);
    }
    return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}