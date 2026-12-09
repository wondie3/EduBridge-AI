"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { clearHandoff, peekHandoff, type Handoff } from "@/lib/handoff";
import { FileText, Library as LibraryIcon, Upload, X } from "lucide-react";
import {
    ACCEPT_ATTRIBUTE,
    MAX_FILE_BYTES,
    MAX_TEXT_CHARS,
    MIN_TEXT_CHARS,
    kindLabel,
    type LibraryDoc,
} from "@/lib/files";
import {
    checkFile,
    listLibrary,
    loadLibraryDoc,
    messageOf,
    saveToLibrary,
    uploadForExtraction,
} from "@/lib/library-client";

type Props = {
    value: string;
    onLoad: (text: string) => void;
    onHandoff?: (handoff: Handoff) => void;
};

type Loaded = {
    label: string;
    totalChars: number;
    truncated: boolean;
    fromLibrary: boolean;
    fileName?: string;
    mimeType?: string;
    sizeBytes?: number;
    ocr?: boolean;
};

function Sources({ value, onLoad, onHandoff }: Props) {
    const searchParams = useSearchParams();
    const docParam = searchParams.get("doc");
    const fileInput = useRef<HTMLInputElement>(null);
    const autoLoaded = useRef<string | null>(null);

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [dragging, setDragging] = useState(false);
    const [loaded, setLoaded] = useState<Loaded | null>(null);

    const [pickerOpen, setPickerOpen] = useState(false);
    const [docs, setDocs] = useState<LibraryDoc[] | null>(null);
    const [pickerError, setPickerError] = useState("");

    const [saveOpen, setSaveOpen] = useState(false);
    const [saveTitle, setSaveTitle] = useState("");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    // Opened from the Library page with ?doc=<id>.
    useEffect(() => {
        if (!docParam || autoLoaded.current === docParam) return;
        autoLoaded.current = docParam;
        loadLibraryDoc(docParam)
            .then((doc) => {
                onLoad(doc.content);
                setLoaded({
                    label: doc.title,
                    totalChars: doc.charCount,
                    truncated: doc.truncated,
                    fromLibrary: true,
                });
            })
            .catch((e) => setError(messageOf(e)));
    }, [docParam, onLoad]);

    // Close the picker with the Escape key.
    useEffect(() => {
        if (!pickerOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setPickerOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [pickerOpen]);

    // Material sent here from another page, for example an AI Chat answer or a quiz.
    useEffect(() => {
        const pending = peekHandoff();
        if (!pending) return;
        const frame = window.requestAnimationFrame(() => {
            clearHandoff();
            onLoad(pending.material);
            setLoaded({
                label: pending.label,
                totalChars: pending.material.length,
                truncated: false,
                fromLibrary: false,
            });
            setSaved(false);
            setError("");
            onHandoff?.(pending);
        });
        return () => window.cancelAnimationFrame(frame);
    }, [onLoad, onHandoff]);

    async function handleFile(file: File) {
        setError("");
        setSaved(false);
        setSaveOpen(false);
        const problem = checkFile(file);
        if (problem) {
            setError(problem);
            return;
        }
        setBusy(true);
        try {
            const result = await uploadForExtraction(file);
            onLoad(result.text);
            setLoaded({
                label: result.fileName,
                totalChars: result.totalChars,
                truncated: result.truncated,
                fromLibrary: false,
                fileName: result.fileName,
                mimeType: result.mimeType,
                sizeBytes: result.sizeBytes,
                ocr: result.ocr,
            });
            setSaveTitle(result.title);
        } catch (e) {
            setError(messageOf(e));
        } finally {
            setBusy(false);
        }
    }

    async function openPicker() {
        setPickerOpen(true);
        setPickerError("");
        setDocs(null);
        try {
            setDocs(await listLibrary());
        } catch (e) {
            setPickerError(messageOf(e));
        }
    }

    async function pick(doc: LibraryDoc) {
        setPickerError("");
        try {
            const full = await loadLibraryDoc(doc.id);
            onLoad(full.content);
            setLoaded({
                label: full.title,
                totalChars: full.charCount,
                truncated: full.truncated,
                fromLibrary: true,
            });
            setError("");
            setSaveOpen(false);
            setPickerOpen(false);
        } catch (e) {
            setPickerError(messageOf(e));
        }
    }

    function openSave() {
        if (!saveTitle.trim()) {
            setSaveTitle(value.trim().split("\n")[0]?.slice(0, 60) ?? "");
        }
        setSaveOpen(true);
    }

    async function handleSave() {
        const title = saveTitle.trim();
        if (!title) return;
        setSaving(true);
        setError("");
        try {
            await saveToLibrary({
                title,
                content: value,
                fileName: loaded?.fileName,
                mimeType: loaded?.mimeType,
                sizeBytes: loaded?.sizeBytes,
                truncated: loaded?.truncated ?? false,
            });
            setSaved(true);
            setSaveOpen(false);
        } catch (e) {
            setError(messageOf(e));
        } finally {
            setSaving(false);
        }
    }

    const canSave = value.trim().length >= MIN_TEXT_CHARS && !loaded?.fromLibrary;
    const maxMb = MAX_FILE_BYTES / (1024 * 1024);

    return (
        <div className="mb-5">
            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFile(file);
                }}
                className={`rounded-2xl border-2 border-dashed p-4 transition-colors ${dragging ? "border-indigo-400 bg-indigo-50" : "border-slate-300 bg-slate-50"
                    }`}
            >
                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => fileInput.current?.click()}
                        disabled={busy}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Upload className="h-4 w-4" aria-hidden="true" />
                        {busy ? "Reading file…" : "Upload a file"}
                    </button>
                    <button
                        type="button"
                        onClick={openPicker}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-surface px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                    >
                        <LibraryIcon className="h-4 w-4" aria-hidden="true" />
                        From my library
                    </button>
                    <p className="text-xs text-slate-500">
                        PDF, Word (.docx), PowerPoint (.pptx) or text, up to {maxMb} MB. You can also drop a
                        file here.
                    </p>
                </div>
                <input
                    ref={fileInput}
                    type="file"
                    accept={ACCEPT_ATTRIBUTE}
                    aria-label="Choose a file to upload"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) handleFile(file);
                    }}
                />
            </div>

            {error && (
                <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            {loaded && (
                <p aria-live="polite" className="mt-3 flex items-center gap-2 text-sm text-slate-700">
                    <FileText className="h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
                    <span className="min-w-0 truncate">
                        {loaded.fromLibrary ? "From your library: " : "Loaded: "}
                        <span className="font-semibold">{loaded.label}</span>
                    </span>
                    <span className="shrink-0 text-slate-500">
                        · {loaded.totalChars.toLocaleString()} characters
                    </span>
                </p>
            )}

            {loaded?.truncated && (
                <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                    This file is longer than {MAX_TEXT_CHARS.toLocaleString()} characters, so only the first
                    part was loaded. Split the file into sections to cover the rest.
                </p>
            )}
            {loaded?.ocr && (
                <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                    This looks like a scanned PDF, so its text was read by AI. Please check it for mistakes
                    before using it.
                </p>
            )}
            {canSave && !saved && !saveOpen && (
                <button
                    type="button"
                    onClick={openSave}
                    className="mt-3 text-sm font-medium text-indigo-700 hover:underline"
                >
                    Save to library
                </button>
            )}

            {saveOpen && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label htmlFor="library-title" className="sr-only">
                        Name for this file
                    </label>
                    <input
                        id="library-title"
                        value={saveTitle}
                        onChange={(e) => setSaveTitle(e.target.value)}
                        maxLength={120}
                        placeholder="Name this file"
                        className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving || !saveTitle.trim()}
                        className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? "Saving…" : "Save"}
                    </button>
                    <button
                        type="button"
                        onClick={() => setSaveOpen(false)}
                        className="rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                    >
                        Cancel
                    </button>
                </div>
            )}

            {saved && (
                <p className="mt-3 text-sm text-emerald-800" role="status">
                    Saved to your library.{" "}
                    <Link href="/library" className="font-medium text-indigo-700 hover:underline">
                        Open library
                    </Link>
                </p>
            )}

            {pickerOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Choose a file from your library"
                >
                    <button
                        type="button"
                        aria-label="Close"
                        onClick={() => setPickerOpen(false)}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />
                    <div className="relative m-3 flex max-h-[80vh] w-full max-w-lg flex-col rounded-3xl border border-edge bg-surface p-5 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-slate-900">Your library</h2>
                            <button
                                type="button"
                                onClick={() => setPickerOpen(false)}
                                aria-label="Close"
                                autoFocus
                                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
                            {pickerError && (
                                <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                                    {pickerError}
                                </p>
                            )}
                            {docs === null && !pickerError && (
                                <p className="text-sm text-slate-500">Loading…</p>
                            )}
                            {docs !== null && docs.length === 0 && (
                                <p className="text-sm text-slate-600">
                                    Nothing saved yet. Upload a file or paste text, then choose{" "}
                                    <span className="font-medium">Save to library</span>, or manage files in the{" "}
                                    <Link href="/library" className="font-medium text-indigo-700 hover:underline">
                                        Library
                                    </Link>
                                    .
                                </p>
                            )}
                            {docs !== null && docs.length > 0 && (
                                <ul className="space-y-2">
                                    {docs.map((doc) => (
                                        <li key={doc.id}>
                                            <button
                                                type="button"
                                                onClick={() => pick(doc)}
                                                className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 p-3 text-left transition-colors hover:bg-slate-50"
                                            >
                                                <span className="rounded-lg bg-indigo-100 px-2 py-1 text-[11px] font-bold text-indigo-700">
                                                    {kindLabel(doc.fileName)}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium text-slate-900">
                                                        {doc.title}
                                                    </span>
                                                    <span className="block text-xs text-slate-500">
                                                        {doc.charCount.toLocaleString()} characters ·{" "}
                                                        {new Date(doc.createdAt).toLocaleDateString(undefined, {
                                                            month: "short",
                                                            day: "numeric",
                                                        })}
                                                    </span>
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function MaterialSources(props: Props) {
    return (
        <Suspense fallback={null}>
            <Sources {...props} />
        </Suspense>
    );
}