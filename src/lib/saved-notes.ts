import { isNotesMode } from "@/lib/notes-modes";
import type { SavedNoteMeta } from "@/lib/notes-types";

export const SAVED_LIST_COLUMNS = "id,title,mode,created_at,updated_at,subject";

export type SavedRow = {
    id: string;
    title: string;
    mode: string;
    created_at: string;
    updated_at: string;
    subject: string | null;
};

export function toMeta(row: SavedRow): SavedNoteMeta {
    return {
        id: row.id,
        title: row.title,
        mode: isNotesMode(row.mode) ? row.mode : "detailed",
        subject: row.subject ?? null,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}