import {
    MAX_FILE_BYTES,
    extensionOf,
    isAllowedKind,
    type ExtractResult,
    type LibraryDoc,
} from "@/lib/files";

export type LibraryDocWithContent = LibraryDoc & { content: string };

export function messageOf(error: unknown): string {
    return error instanceof Error ? error.message : "Something went wrong.";
}

// Quick checks before uploading. The server checks again.
export function checkFile(file: File): string | null {
    const ext = extensionOf(file.name);
    if (ext === "doc" || ext === "ppt") {
        return "Older .doc and .ppt files aren't supported. Save the file as .docx or .pptx and try again.";
    }
    if (!isAllowedKind(ext)) {
        return "Unsupported file type. Use PDF, Word (.docx), PowerPoint (.pptx), or a text file (.txt, .md).";
    }
    if (file.size === 0) return "That file is empty.";
    if (file.size > MAX_FILE_BYTES) {
        return `That file is larger than ${MAX_FILE_BYTES / (1024 * 1024)} MB.`;
    }
    return null;
}

async function readJson(res: Response): Promise<unknown> {
    try {
        return await res.json();
    } catch {
        return null;
    }
}

function failure(res: Response, data: unknown, fallback: string): Error {
    if (res.status === 413) {
        return new Error(`That file is too large. The limit is ${MAX_FILE_BYTES / (1024 * 1024)} MB.`);
    }
    if (typeof data === "object" && data !== null && "error" in data) {
        const message = (data as { error: unknown }).error;
        if (typeof message === "string") return new Error(message);
    }
    return new Error(fallback);
}

export async function uploadForExtraction(file: File): Promise<ExtractResult> {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/extract", { method: "POST", body: form });
    const data = await readJson(res);
    if (!res.ok) throw failure(res, data, "Couldn't read this file. Please try again.");
    return data as ExtractResult;
}

export async function listLibrary(): Promise<LibraryDoc[]> {
    const res = await fetch("/api/library");
    const data = await readJson(res);
    if (!res.ok) throw failure(res, data, "Couldn't load your library.");
    return (data as { documents: LibraryDoc[] }).documents;
}

export async function loadLibraryDoc(id: string): Promise<LibraryDocWithContent> {
    const res = await fetch(`/api/library/${id}`);
    const data = await readJson(res);
    if (!res.ok) throw failure(res, data, "Couldn't load this file.");
    return (data as { document: LibraryDocWithContent }).document;
}

export async function saveToLibrary(payload: {
    title: string;
    content: string;
    fileName?: string;
    mimeType?: string;
    sizeBytes?: number;
    truncated?: boolean;
}): Promise<LibraryDoc> {
    const res = await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    const data = await readJson(res);
    if (!res.ok) throw failure(res, data, "Couldn't save to your library.");
    return (data as { document: LibraryDoc }).document;
}

export async function renameDoc(id: string, title: string): Promise<LibraryDoc> {
    const res = await fetch(`/api/library/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
    });
    const data = await readJson(res);
    if (!res.ok) throw failure(res, data, "Couldn't rename this file.");
    return (data as { document: LibraryDoc }).document;
}

export async function deleteDoc(id: string): Promise<void> {
    const res = await fetch(`/api/library/${id}`, { method: "DELETE" });
    if (!res.ok) throw failure(res, await readJson(res), "Couldn't delete this file.");
}
export async function setDocSubject(id: string, subject: string | null): Promise<LibraryDoc> {
    const res = await fetch(`/api/library/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject }),
    });
    const data = await readJson(res);
    if (!res.ok) throw failure(res, data, "Couldn't change the subject.");
    return (data as { document: LibraryDoc }).document;
}