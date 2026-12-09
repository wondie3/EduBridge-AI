import type { SavedNote, SavedNoteMeta, SmartNotes } from "@/lib/notes-types";
import type { NotesMode } from "@/lib/notes-modes";

async function request<T>(url: string, init: RequestInit | undefined, fallback: string): Promise<T> {
    const res = await fetch(url, init);
    let data: unknown = null;
    try {
        data = await res.json();
    } catch {
        data = null;
    }
    if (!res.ok) {
        const message =
            typeof data === "object" && data !== null && "error" in data
                ? (data as { error: unknown }).error
                : null;
        throw new Error(typeof message === "string" ? message : fallback);
    }
    return data as T;
}

const json = (method: string, body: unknown): RequestInit => ({
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
});

export async function listSavedNotes(): Promise<SavedNoteMeta[]> {
    const data = await request<{ notes: SavedNoteMeta[] }>(
        "/api/saved-notes",
        undefined,
        "Couldn't load your saved notes.",
    );
    return data.notes;
}

export async function loadSavedNote(id: string): Promise<SavedNote> {
    const data = await request<{ note: SavedNote }>(
        `/api/saved-notes/${id}`,
        undefined,
        "Couldn't load this note.",
    );
    return data.note;
}

export async function createSavedNote(payload: {
    title: string;
    mode: NotesMode;
    notes: SmartNotes;
    subject?: string | null;
}): Promise<SavedNoteMeta> {
    const data = await request<{ note: SavedNoteMeta }>(
        "/api/saved-notes",
        json("POST", payload),
        "Couldn't save these notes.",
    );
    return data.note;
}

export async function updateSavedNote(
    id: string,
    payload: { title?: string; notes?: SmartNotes; subject?: string | null },
): Promise<SavedNoteMeta> {
    const data = await request<{ note: SavedNoteMeta }>(
        `/api/saved-notes/${id}`,
        json("PATCH", payload),
        "Couldn't save your changes.",
    );
    return data.note;
}

export async function deleteSavedNote(id: string): Promise<void> {
    await request<{ ok: true }>(
        `/api/saved-notes/${id}`,
        { method: "DELETE" },
        "Couldn't delete this note.",
    );
}