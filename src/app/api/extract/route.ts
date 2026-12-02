import { guardRequest } from "@/lib/guard";
import {
    ExtractError,
    ScannedPdfError,
    extractDocumentText,
    finalizeText,
} from "@/lib/extract";
import { MAX_OCR_PAGES, transcribeScannedPdf } from "@/lib/ocr";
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

        let extracted: { text: string; truncated: boolean; totalChars: number };
        let usedOcr = false;

        try {
            extracted = await extractDocumentText(ext, bytes);
        } catch (err) {
            if (!(err instanceof ScannedPdfError)) throw err;

            if (err.pages > MAX_OCR_PAGES) {
                throw new ExtractError(
                    `This looks like a scanned PDF with ${err.pages} pages. Scanned PDFs are limited to ${MAX_OCR_PAGES} pages for now.`,
                );
            }

            // Reading a scan uses the AI, so it counts against the student's AI allowance.
            const ai = await guardRequest("ai");
            if (!ai.ok) return ai.response;

            const raw = await transcribeScannedPdf(bytes);
            extracted = finalizeText(
                raw,
                true,
                "Couldn't find readable text in this scan. Try a clearer or higher-quality file.",
            );
            usedOcr = true;
        }

        const result: ExtractResult = {
            ...extracted,
            fileName: file.name.slice(0, 200),
            title: titleFromFileName(file.name),
            mimeType: file.type.slice(0, 100),
            sizeBytes: file.size,
            ocr: usedOcr,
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