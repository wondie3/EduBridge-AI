import { guardRequest } from "@/lib/guard";
import { ExtractError, extractDocumentText } from "@/lib/extract";
import {
    MAX_FILE_BYTES,
    extensionOf,
    isAllowedKind,
    titleFromFileName,
    type ExtractResult,
} from "@/lib/files";

const MAX_MB = MAX_FILE_BYTES / (1024 * 1024);

export async function POST(request: Request) {
    const guard = await guardRequest("upload");
    if (!guard.ok) return guard.response;

    let form: FormData;
    try {
        form = await request.formData();
    } catch {
        return Response.json({ error: "Couldn't read the upload. Please try again." }, { status: 400 });
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
        return Response.json({ error: "Please choose a file." }, { status: 400 });
    }
    if (file.size === 0) {
        return Response.json({ error: "That file is empty." }, { status: 400 });
    }
    if (file.size > MAX_FILE_BYTES) {
        return Response.json({ error: `That file is larger than ${MAX_MB} MB.` }, { status: 413 });
    }

    const ext = extensionOf(file.name);
    if (ext === "doc" || ext === "ppt") {
        return Response.json(
            { error: "Older .doc and .ppt files aren't supported. Save the file as .docx or .pptx and try again." },
            { status: 415 },
        );
    }
    if (!isAllowedKind(ext)) {
        return Response.json(
            { error: "Unsupported file type. Use PDF, Word (.docx), PowerPoint (.pptx), or a text file (.txt, .md)." },
            { status: 415 },
        );
    }

    try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const { text, truncated, totalChars } = await extractDocumentText(ext, bytes);

        const result: ExtractResult = {
            text,
            truncated,
            totalChars,
            fileName: file.name.slice(0, 200),
            title: titleFromFileName(file.name),
            mimeType: file.type.slice(0, 100),
            sizeBytes: file.size,
        };
        return Response.json(result);
    } catch (err) {
        if (err instanceof ExtractError) {
            return Response.json({ error: err.message }, { status: 422 });
        }
        console.error("Extract error:", err instanceof Error ? err.message : err);
        return Response.json(
            { error: "Couldn't read this file. Please try another one." },
            { status: 500 },
        );
    }
}