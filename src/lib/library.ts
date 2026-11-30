import type { LibraryDoc } from "@/lib/files";

export const LIST_COLUMNS =
    "id,title,file_name,mime_type,size_bytes,char_count,truncated,created_at";

export type DocRow = {
    id: string;
    title: string;
    file_name: string | null;
    mime_type: string | null;
    size_bytes: number | null;
    char_count: number;
    truncated: boolean;
    created_at: string;
};

export function toDoc(row: DocRow): LibraryDoc {
    return {
        id: row.id,
        title: row.title,
        fileName: row.file_name,
        mimeType: row.mime_type,
        sizeBytes: row.size_bytes,
        charCount: row.char_count,
        truncated: row.truncated,
        createdAt: row.created_at,
    };
}

export const isUuid = (value: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);