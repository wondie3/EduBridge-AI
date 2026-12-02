import { extractText as extractPdfText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";
import JSZip from "jszip";
import { MAX_TEXT_CHARS, MIN_TEXT_CHARS, type FileKind } from "@/lib/files";

const MAX_PDF_PAGES = 300;
const MAX_SLIDES = 300;
const MAX_ZIP_ENTRY_BYTES = 5_000_000;

// A message that is safe to show to the person using the app.
export class ExtractError extends Error { }

// A PDF with pages but almost no selectable text, so it is probably a scan.
export class ScannedPdfError extends ExtractError {
    pages: number;
    constructor(pages: number) {
        super("No selectable text was found in this PDF. It may be a scan or photos of pages.");
        this.pages = pages;
    }
}

const startsWith = (bytes: Uint8Array, prefix: number[]) =>
    prefix.every((value, i) => bytes[i] === value);

function normalize(raw: string, collapseSpaces: boolean): string {
    let text = raw.replace(/\u0000/g, "").replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n");
    if (collapseSpaces) text = text.replace(/[ \t]{2,}/g, " ");
    return text.replace(/\n{3,}/g, "\n\n").trim();
}

async function fromPdf(bytes: Uint8Array): Promise<string> {
    if (!startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) {
        throw new ExtractError("That file doesn't look like a valid PDF.");
    }
    const pdf = await getDocumentProxy(bytes).catch(() => null);
    if (!pdf) {
        throw new ExtractError("Couldn't read this PDF. It may be damaged or password-protected.");
    }
    try {
        const pageCount = pdf.numPages;
        if (pageCount > MAX_PDF_PAGES) {
            throw new ExtractError(
                `This PDF has ${pageCount} pages. The limit is ${MAX_PDF_PAGES}. Try splitting it.`,
            );
        }

        // One entry per page, so every page can be marked.
        const { text: pages } = await extractPdfText(pdf, { mergePages: false });
        const trimmed = pages.map((page, i) => ({ n: i + 1, text: page.trim() }));
        const nonEmpty = trimmed.filter((p) => p.text);

        const characters = nonEmpty.reduce((sum, p) => sum + p.text.length, 0);
        if (characters < Math.max(MIN_TEXT_CHARS, pageCount * 20)) {
            throw new ScannedPdfError(pageCount);
        }

        return nonEmpty.map((p) => `[Page ${p.n}]\n${p.text}`).join("\n\n");
    } finally {
        try {
            const cleanup = (pdf as unknown as { destroy?: () => unknown }).destroy;
            if (typeof cleanup === "function") await cleanup.call(pdf);
        } catch {
            // Cleanup is best-effort.
        }
    }
}

async function fromDocx(bytes: Uint8Array): Promise<string> {
    if (!startsWith(bytes, [0x50, 0x4b])) {
        throw new ExtractError("That file doesn't look like a Word .docx document.");
    }
    try {
        const buffer = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
    } catch {
        throw new ExtractError(
            "Couldn't read this Word file. Make sure it's a .docx, not an older .doc.",
        );
    }
}

function decodeXml(value: string): string {
    const fromCode = (code: number) => {
        try {
            return String.fromCodePoint(code);
        } catch {
            return "";
        }
    };
    return value
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => fromCode(parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec: string) => fromCode(parseInt(dec, 10)))
        .replace(/&amp;/g, "&");
}

function slideText(xml: string): string {
    const paragraphs = xml.match(/<a:p[\s>][\s\S]*?<\/a:p>/g) ?? [];
    const lines: string[] = [];
    for (const paragraph of paragraphs) {
        const runs = paragraph.match(/<a:t(?:\s[^>]*)?>[\s\S]*?<\/a:t>/g) ?? [];
        const line = runs.map((run) => decodeXml(run.replace(/<[^>]+>/g, ""))).join("");
        if (line.trim()) lines.push(line.trim());
    }
    return lines.join("\n");
}

async function fromPptx(bytes: Uint8Array): Promise<string> {
    if (!startsWith(bytes, [0x50, 0x4b])) {
        throw new ExtractError("That file doesn't look like a PowerPoint .pptx presentation.");
    }
    const zip = await JSZip.loadAsync(bytes).catch(() => null);
    if (!zip) {
        throw new ExtractError(
            "Couldn't read this PowerPoint file. Make sure it's a .pptx, not an older .ppt.",
        );
    }

    const slides = Object.keys(zip.files)
        .map((name) => ({ name, n: Number(/^ppt\/slides\/slide(\d+)\.xml$/.exec(name)?.[1]) }))
        .filter((slide) => Number.isFinite(slide.n))
        .sort((a, b) => a.n - b.n);

    if (slides.length === 0) throw new ExtractError("No slides were found in this file.");
    if (slides.length > MAX_SLIDES) {
        throw new ExtractError(`This presentation has ${slides.length} slides. The limit is ${MAX_SLIDES}.`);
    }

    const parts: string[] = [];
    let total = 0;
    for (const { name, n } of slides) {
        const entry = zip.file(name);
        if (!entry) continue;
        // Best-effort guard against zip bombs: skip oversized slide files.
        const size = (entry as unknown as { _data?: { uncompressedSize?: number } })._data
            ?.uncompressedSize;
        if (typeof size === "number" && size > MAX_ZIP_ENTRY_BYTES) continue;

        const text = slideText(await entry.async("string"));
        if (text) {
            parts.push(`[Slide ${n}]\n${text}`);
            total += text.length;
        }
        if (total > MAX_TEXT_CHARS * 2) break;
    }
    return parts.join("\n\n");
}

function fromText(bytes: Uint8Array): string {
    if (bytes.includes(0)) throw new ExtractError("That doesn't look like a text file.");
    return new TextDecoder("utf-8").decode(bytes).replace(/^\uFEFF/, "");
}

// Cleans the text, checks there is enough of it, and shortens it if it is too long.
export function finalizeText(
    raw: string,
    collapseSpaces: boolean,
    tooLittleMessage = "There isn't enough text in this file to work with.",
): { text: string; truncated: boolean; totalChars: number } {
    const text = normalize(raw, collapseSpaces);
    const totalChars = text.length;

    if (totalChars < MIN_TEXT_CHARS) throw new ExtractError(tooLittleMessage);

    if (totalChars > MAX_TEXT_CHARS) {
        return { text: text.slice(0, MAX_TEXT_CHARS).trimEnd(), truncated: true, totalChars };
    }
    return { text, truncated: false, totalChars };
}

export async function extractDocumentText(
    kind: FileKind,
    bytes: Uint8Array,
): Promise<{ text: string; truncated: boolean; totalChars: number }> {
    let raw: string;
    switch (kind) {
        case "pdf":
            raw = await fromPdf(bytes);
            break;
        case "docx":
            raw = await fromDocx(bytes);
            break;
        case "pptx":
            raw = await fromPptx(bytes);
            break;
        default:
            raw = fromText(bytes);
    }
    return finalizeText(raw, kind !== "txt" && kind !== "md");
}