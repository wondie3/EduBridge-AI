"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Pencil, Search, Trash2, Upload } from "lucide-react";
import SubjectFilter from "@/components/SubjectFilter";
import SubjectPicker from "@/components/SubjectPicker";
import {
    ACCEPT_ATTRIBUTE,
    MAX_FILE_BYTES,
    MAX_LIBRARY_DOCS,
    MAX_TEXT_CHARS,
    extensionOf,
    formatBytes,
    kindLabel,
    type LibraryDoc,
} from "@/lib/files";
import {
    checkFile,
    deleteDoc,
    listLibrary,
    messageOf,
    renameDoc,
    saveToLibrary,
    setDocSubject,
    uploadForExtraction,
} from "@/lib/library-client";
import { useLearningProfile } from "@/lib/profile-store";
import { matchesSubject, subjectOptions } from "@/lib/subjects";

type Group = "all" | "pdf" | "word" | "slides" | "text";

const FILTERS: { value: Group; label: string }[] = [
    { value: "all", label: "All" },
    { value: "pdf", label: "PDF" },
    { value: "word", label: "Word" },
    { value: "slides", label: "Slides" },
    { value: "text", label: "Text" },
];

function groupOf(fileName: string | null): Exclude<Group, "all"> {
    const ext = fileName ? extensionOf(fileName) : "";
    if (ext === "pdf") return "pdf";
    if (ext === "docx") return "word";
    if (ext === "pptx") return "slides";
    return "text";
}

// Pastel covers use fixed colours so they stay pastel in dark mode, like real books.
const COVERS: Record<string, string> = {
    pdf: "from-[#fed7aa] to-[#fdba74]",
    docx: "from-[#bfdbfe] to-[#93c5fd]",
    pptx: "from-[#fde68a] to-[#fcd34d]",
    txt: "from-[#a7f3d0] to-[#6ee7b7]",
    md: "from-[#ddd6fe] to-[#c4b5fd]",
};
const DEFAULT_COVER = "from-[#c7d2fe] to-[#a5b4fc]";

function coverFor(fileName: string | null) {
    const ext = fileName ? extensionOf(fileName) : "";
    return COVERS[ext] ?? DEFAULT_COVER;
}

function Cover({ doc }: { doc: LibraryDoc }) {
    return (
        <div
            aria-hidden="true"
            className={`relative flex aspect-[3/4] overflow-hidden rounded-xl bg-gradient-to-br shadow-md ${coverFor(doc.fileName)}`}
        >
            <div className="w-3 shrink-0 bg-black/10" />
            <div className="flex min-w-0 flex-1 flex-col items-center justify-between px-3 py-4 text-center text-[#1e293b]">
                <span className="rounded-full bg-white/50 px-2 py-0.5 text-[10px] font-bold tracking-widest">
                    {kindLabel(doc.fileName)}
                </span>
                <div>
                    <p className="line-clamp-4 text-sm font-extrabold uppercase leading-tight tracking-wide [font-family:var(--font-display)]">
                        {doc.title}
                    </p>
                    <span className="mx-auto mt-3 block h-0.5 w-8 rounded-full bg-[#1e293b]/40" />
                </div>
                <span className="text-[10px] font-medium opacity-70">
                    {doc.charCount.toLocaleString()} characters
                </span>
            </div>
        </div>
    );
}

export default function LibraryManager() {
    const { profile } = useLearningProfile();
    const fileInput = useRef<HTMLInputElement>(null);
    const [docs, setDocs] = useState<LibraryDoc[] | null>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [renamingId, setRenamingId] = useState<string | null>(null);
    const [renameValue, setRenameValue] = useState("");
    const [query, setQuery] = useState("");
    const [group, setGroup] = useState<Group>("all");
    const [subjectFilter, setSubjectFilter] = useState("");

    useEffect(() => {
        let cancelled = false;
        listLibrary()
            .then((list) => {
                if (!cancelled) setDocs(list);
            })
            .catch((e) => {
                if (!cancelled) {
                    setDocs([]);
                    setError(messageOf(e));
                }
            });
        return () => {
            cancelled = true;
        };
    }, []);

    async function handleFile(file: File) {
        setError("");
        const problem = checkFile(file);
        if (problem) {
            setError(problem);
            return;
        }
        if ((docs?.length ?? 0) >= MAX_LIBRARY_DOCS) {
            setError(`Your library is full (${MAX_LIBRARY_DOCS} files). Delete one to add another.`);
            return;
        }
        setBusy(true);
        try {
            const result = await uploadForExtraction(file);
            const doc = await saveToLibrary({
                title: result.title,
                content: result.text,
                fileName: result.fileName,
                mimeType: result.mimeType,
                sizeBytes: result.sizeBytes,
                truncated: result.truncated,
            });
            setDocs((prev) => [doc, ...(prev ?? [])]);
        } catch (e) {
            setError(messageOf(e));
        } finally {
            setBusy(false);
        }
    }

    async function commitRename(doc: LibraryDoc) {
        const title = renameValue.trim();
        setRenamingId(null);
        if (!title || title === doc.title) return;
        try {
            const updated = await renameDoc(doc.id, title);
            setDocs((prev) => prev?.map((d) => (d.id === doc.id ? updated : d)) ?? prev);
        } catch (e) {
            setError(messageOf(e));
        }
    }

    async function changeSubject(doc: LibraryDoc, subject: string | null) {
        setError("");
        // Show the change straight away, and put it back if saving fails.
        setDocs((prev) => prev?.map((d) => (d.id === doc.id ? { ...d, subject } : d)) ?? prev);
        try {
            const updated = await setDocSubject(doc.id, subject);
            setDocs((prev) => prev?.map((d) => (d.id === doc.id ? updated : d)) ?? prev);
        } catch (e) {
            setDocs((prev) => prev?.map((d) => (d.id === doc.id ? doc : d)) ?? prev);
            setError(messageOf(e));
        }
    }

    async function handleDelete(doc: LibraryDoc) {
        if (!window.confirm(`Delete "${doc.title}" from your library?`)) return;
        try {
            await deleteDoc(doc.id);
            setDocs((prev) => prev?.filter((d) => d.id !== doc.id) ?? prev);
        } catch (e) {
            setError(messageOf(e));
        }
    }

    const maxMb = MAX_FILE_BYTES / (1024 * 1024);
    const q = query.trim().toLowerCase();
    const subjectList = subjectOptions(profile.subjects, docs ?? []);
    const visible =
        docs?.filter(
            (d) =>
                (group === "all" || groupOf(d.fileName) === group) &&
                matchesSubject(d.subject, subjectFilter) &&
                (!q || d.title.toLowerCase().includes(q) || (d.fileName ?? "").toLowerCase().includes(q)),
        ) ?? [];
    const filtering = q !== "" || group !== "all" || subjectFilter !== "";

    return (
        <div
            className="space-y-6"
            onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
            }}
            onDragLeave={(e) => {
                if (e.currentTarget === e.target) setDragging(false);
            }}
            onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFile(file);
            }}
        >
            {/* Search and filters */}
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-0 flex-1 sm:max-w-sm">
                    <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                        aria-hidden="true"
                    />
                    <label htmlFor="library-search" className="sr-only">
                        Search your files
                    </label>
                    <input
                        id="library-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search your files…"
                        className="w-full rounded-xl border border-slate-300 bg-surface py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                </div>
                <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
                    {FILTERS.map((f) => (
                        <button
                            key={f.value}
                            type="button"
                            aria-pressed={group === f.value}
                            onClick={() => setGroup(f.value)}
                            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${group === f.value
                                    ? "bg-indigo-600 text-white"
                                    : "border border-slate-300 bg-surface text-slate-700 hover:bg-slate-100"
                                }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
                <SubjectFilter
                    id="library-subject-filter"
                    subjects={subjectList}
                    value={subjectFilter}
                    onChange={setSubjectFilter}
                />
            </div>

            {error && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            {docs !== null && (
                <p className="text-sm text-slate-600" aria-live="polite">
                    {filtering ? `${visible.length} of ${docs.length}` : docs.length} of {MAX_LIBRARY_DOCS}{" "}
                    files
                </p>
            )}

            <input
                ref={fileInput}
                type="file"
                accept={ACCEPT_ATTRIBUTE}
                aria-label="Choose a file to add to your library"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) handleFile(file);
                }}
            />

            {docs === null ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div
                            key={i}
                            className="aspect-[3/4] animate-pulse rounded-2xl bg-slate-100"
                            aria-hidden="true"
                        />
                    ))}
                </div>
            ) : (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                    {/* Add-a-file tile */}
                    <li>
                        <button
                            type="button"
                            onClick={() => fileInput.current?.click()}
                            disabled={busy}
                            className={`flex h-full min-h-[18rem] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed p-4 text-center transition-colors disabled:cursor-not-allowed ${dragging
                                    ? "border-indigo-400 bg-indigo-50"
                                    : "border-slate-300 bg-surface hover:bg-slate-50"
                                }`}
                        >
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                                <Upload className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="mt-3 text-sm font-semibold text-slate-900">
                                {busy ? "Reading and saving…" : "Add a file"}
                            </span>
                            <span className="mt-1 text-xs text-slate-500">
                                PDF, Word, PowerPoint or text, up to {maxMb} MB
                            </span>
                            <span className="mt-1 text-xs text-slate-500">or drop it anywhere here</span>
                        </button>
                    </li>

                    {visible.map((doc) => (
                        <li
                            key={doc.id}
                            className="flex flex-col rounded-2xl border border-slate-200 bg-surface p-3 shadow-sm transition-shadow hover:shadow-md"
                        >
                            <Cover doc={doc} />

                            <div className="mt-3 min-w-0 flex-1">
                                {renamingId === doc.id ? (
                                    <input
                                        value={renameValue}
                                        onChange={(e) => setRenameValue(e.target.value)}
                                        onBlur={() => commitRename(doc)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") commitRename(doc);
                                            if (e.key === "Escape") setRenamingId(null);
                                        }}
                                        maxLength={120}
                                        aria-label="File name"
                                        autoFocus
                                        className="w-full rounded-lg border border-slate-300 bg-surface px-2 py-1 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                                    />
                                ) : (
                                    <p className="line-clamp-2 text-sm font-semibold text-slate-900">{doc.title}</p>
                                )}
                                <p className="mt-1 text-xs text-slate-500">
                                    {new Date(doc.createdAt).toLocaleDateString(undefined, {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                    })}
                                    {doc.sizeBytes !== null ? ` · ${formatBytes(doc.sizeBytes)}` : ""}
                                </p>
                                <div className="mt-2">
                                    <SubjectPicker
                                        id={`subject-${doc.id}`}
                                        compact
                                        value={doc.subject}
                                        onChange={(subject) => changeSubject(doc, subject)}
                                    />
                                </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                                <span
                                    title={
                                        doc.truncated
                                            ? `Longer than ${MAX_TEXT_CHARS.toLocaleString()} characters, so only the first part was saved.`
                                            : undefined
                                    }
                                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${doc.truncated
                                            ? "bg-amber-100 text-amber-800"
                                            : "bg-emerald-100 text-emerald-800"
                                        }`}
                                >
                                    {doc.truncated ? "Shortened" : "Ready"}
                                </span>
                                <div className="flex gap-0.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setRenamingId(doc.id);
                                            setRenameValue(doc.title);
                                        }}
                                        aria-label={`Rename ${doc.title}`}
                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                    >
                                        <Pencil className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(doc)}
                                        aria-label={`Delete ${doc.title}`}
                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                                    >
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200 pt-3">
                                {[
                                    { href: `/notes?doc=${doc.id}`, label: "Notes" },
                                    { href: `/tutor?doc=${doc.id}`, label: "Tutor" },
                                    { href: `/quiz?doc=${doc.id}`, label: "Quiz" },
                                ].map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        aria-label={`Use ${doc.title} in ${link.label}`}
                                        className="rounded-full bg-indigo-100 px-2.5 py-1 text-[11px] font-medium text-indigo-700 transition-colors hover:bg-indigo-200"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {docs !== null && docs.length === 0 && !error && (
                <p className="text-center text-sm text-slate-600">
                    Your library is empty. Add a file above, then use it in Smart Notes, the AI Tutor, or
                    Quizzes. We save the text from your file, not the original.
                </p>
            )}

            {docs !== null && docs.length > 0 && visible.length === 0 && (
                <p className="text-center text-sm text-slate-600">No files match your search.</p>
            )}
        </div>
    );
}