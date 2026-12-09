export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_TEXT_CHARS = 40000;
export const MIN_TEXT_CHARS = 40;
export const MAX_LIBRARY_DOCS = 50;

export const ALLOWED_EXTENSIONS = ["pdf", "docx", "pptx", "txt", "md"] as const;
export type FileKind = (typeof ALLOWED_EXTENSIONS)[number];
export const ACCEPT_ATTRIBUTE = ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(",");

export function extensionOf(fileName: string): string {
    const dot = fileName.lastIndexOf(".");
    return dot === -1 ? "" : fileName.slice(dot + 1).toLowerCase();
}

export function isAllowedKind(ext: string): ext is FileKind {
    return (ALLOWED_EXTENSIONS as readonly string[]).includes(ext);
}

export function titleFromFileName(fileName: string): string {
    const dot = fileName.lastIndexOf(".");
    const base = dot > 0 ? fileName.slice(0, dot) : fileName;
    return base.replace(/_+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || "Untitled";
}

export function kindLabel(fileName: string | null): string {
    const ext = fileName ? extensionOf(fileName) : "";
    return ext ? ext.toUpperCase() : "TEXT";
}

export function formatBytes(bytes: number | null): string {
    if (bytes === null) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export type ExtractResult = {
    text: string;
    truncated: boolean;
    totalChars: number;
    fileName: string;
    title: string;
    mimeType: string;
    sizeBytes: number;
    ocr?: boolean;
};

export type LibraryDoc = {
    id: string;
    title: string;
    fileName: string | null;
    mimeType: string | null;
    sizeBytes: number | null;
    charCount: number;
    truncated: boolean;
    createdAt: string;
    subject: string | null;
};