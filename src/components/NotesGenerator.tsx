"use client";

import { useEffect, useState } from "react";
import { Download, Printer, RefreshCw } from "lucide-react";
import MaterialSources from "@/components/MaterialSources";
import SlowHint from "@/components/SlowHint";
import type { SmartNotes } from "@/lib/notes-types";
import { NOTES_MODES, SECTION_LABELS, type NotesMode, type SectionKey } from "@/lib/notes-modes";
import { downloadTextFile, fileNameFor, notesToMarkdown } from "@/lib/notes-export";

function SourceChip({ source }: { source: string }) {
    if (!source.trim()) return null;
    return (
        <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
            {source}
        </span>
    );
}
function SectionHeader({
    section,
    regenerating,
    onRegenerate,
}: {
    section: SectionKey;
    regenerating: SectionKey | null;
    onRegenerate: (section: SectionKey) => void;
}) {
    const busy = regenerating === section;
    return (
        <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-slate-900">{SECTION_LABELS[section]}</h3>
            <button
                type="button"
                onClick={() => onRegenerate(section)}
                disabled={regenerating !== null}
                className="no-print inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} aria-hidden="true" />
                {busy ? "Regenerating…" : "Regenerate"}
            </button>
        </div>
    );
}
export default function NotesGenerator() {
    const [material, setMaterial] = useState("");
    const [mode, setMode] = useState<NotesMode>("detailed");
    const [notes, setNotes] = useState<SmartNotes | null>(null);
    // The material and style the notes were made from, so a regenerated section matches them.
    const [generated, setGenerated] = useState<{ material: string; mode: NotesMode } | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [regenerating, setRegenerating] = useState<SectionKey | null>(null);
    const [regenError, setRegenError] = useState("");

    // Printing: always print in light colours and show the review answers.
    useEffect(() => {
        let wasDark = false;
        let opened: HTMLDetailsElement[] = [];

        const before = () => {
            const root = document.documentElement;
            wasDark = root.classList.contains("dark");
            if (wasDark) root.classList.remove("dark");
            opened = Array.from(
                document.querySelectorAll<HTMLDetailsElement>("#notes-print details"),
            ).filter((d) => !d.open);
            opened.forEach((d) => {
                d.open = true;
            });
        };
        const after = () => {
            if (wasDark) document.documentElement.classList.add("dark");
            wasDark = false;
            opened.forEach((d) => {
                d.open = false;
            });
            opened = [];
        };

        window.addEventListener("beforeprint", before);
        window.addEventListener("afterprint", after);
        return () => {
            window.removeEventListener("beforeprint", before);
            window.removeEventListener("afterprint", after);
            after();
        };
    }, []);

    async function handleGenerate() {
        setLoading(true);
        setError("");
        setRegenError("");
        setNotes(null);
        setGenerated(null);
        try {
            const res = await fetch("/api/notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ material, mode }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
            setNotes(data.notes);
            setGenerated({ material, mode });
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    async function regenerate(section: SectionKey) {
        if (!notes || !generated || regenerating) return;
        setRegenerating(section);
        setRegenError("");
        try {
            const res = await fetch("/api/notes/section", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    material: generated.material,
                    mode: generated.mode,
                    section,
                    notes,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
            setNotes((prev) => (prev ? { ...prev, [section]: data.value } : prev));
        } catch (e) {
            setRegenError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setRegenerating(null);
        }
    }



    const modeLabel = NOTES_MODES.find((m) => m.value === generated?.mode)?.label ?? "";

    return (
        <div className="space-y-8">
            <section className="no-print rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                <MaterialSources value={material} onLoad={setMaterial} />
                <label htmlFor="material" className="block text-sm font-medium text-slate-700">
                    Paste your class material
                </label>
                <textarea
                    id="material"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    rows={10}
                    maxLength={40000}
                    placeholder="Paste lecture notes, a textbook section, or slides text here…"
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-surface p-3 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <p className="mt-2 text-xs text-slate-500">{material.length} / 40000 characters</p>

                <div className="mt-5">
                    <p className="text-sm font-medium text-slate-700">Notes style</p>
                    <div role="radiogroup" aria-label="Notes style" className="mt-2 grid gap-2 sm:grid-cols-3">
                        {NOTES_MODES.map((m) => {
                            const active = mode === m.value;
                            return (
                                <button
                                    key={m.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={active}
                                    onClick={() => setMode(m.value)}
                                    className={`rounded-xl border p-3 text-left transition-colors ${active
                                        ? "border-indigo-500 bg-indigo-50"
                                        : "border-slate-300 hover:bg-slate-50"
                                        }`}
                                >
                                    <span
                                        className={`block text-sm font-semibold ${active ? "text-indigo-700" : "text-slate-800"
                                            }`}
                                    >
                                        {m.label}
                                    </span>
                                    <span className="block text-xs text-slate-500">{m.hint}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-5 flex justify-end">
                    <button
                        onClick={handleGenerate}
                        disabled={loading || material.trim().length < 40}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Creating notes…" : "Create notes"}
                    </button>
                </div>
                <SlowHint active={loading} />
                {error && (
                    <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}
            </section>

            {notes && (
                <div className="space-y-4">
                    <div className="no-print flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-slate-600">
                            Style: <span className="font-medium text-slate-900">{modeLabel}</span>
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                            >
                                <Printer className="h-4 w-4" aria-hidden="true" />
                                Export PDF
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    downloadTextFile(fileNameFor(notes.title), notesToMarkdown(notes))
                                }
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                            >
                                <Download className="h-4 w-4" aria-hidden="true" />
                                Download .md
                            </button>
                        </div>
                    </div>

                    {regenError && (
                        <p role="alert" className="no-print rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {regenError}
                        </p>
                    )}

                    <article id="notes-print" className="space-y-6" aria-live="polite">
                        <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                            <h2 className="text-2xl font-semibold text-slate-900">{notes.title}</h2>
                            <div className="mt-3">
                                <SectionHeader section="summary" regenerating={regenerating} onRegenerate={regenerate} />
                                <p className="mt-2 whitespace-pre-line text-slate-700">{notes.summary}</p>
                            </div>
                        </section>

                        {notes.examFocus.length > 0 && (
                            <section>
                                <SectionHeader section="examFocus" regenerating={regenerating} onRegenerate={regenerate} />
                                <div className="mt-3 space-y-3">
                                    {notes.examFocus.map((e, i) => (
                                        <div
                                            key={i}
                                            className="rounded-2xl bg-amber-50 p-5 print:break-inside-avoid print:border print:border-slate-300"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <p className="font-semibold text-amber-900">{e.topic}</p>
                                                <SourceChip source={e.source} />
                                            </div>
                                            <p className="mt-1 text-sm text-slate-700">{e.why}</p>
                                        </div>
                                    ))}
                                    <p className="text-xs text-slate-500">
                                        These are revision priorities based on your material, not predictions of the
                                        real exam.
                                    </p>
                                </div>
                            </section>
                        )}

                        {notes.keyConcepts.length > 0 && (
                            <section>
                                <SectionHeader section="keyConcepts" regenerating={regenerating} onRegenerate={regenerate} />
                                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                                    {notes.keyConcepts.map((c, i) => (
                                        <div
                                            key={i}
                                            className="rounded-2xl bg-indigo-50 p-5 print:break-inside-avoid print:border print:border-slate-300"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <p className="font-semibold text-indigo-900">{c.term}</p>
                                                <SourceChip source={c.source} />
                                            </div>
                                            <p className="mt-1 text-sm text-slate-700">{c.explanation}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {notes.formulas.length > 0 && (
                            <section>
                                <SectionHeader section="formulas" regenerating={regenerating} onRegenerate={regenerate} />
                                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                                    {notes.formulas.map((f, i) => (
                                        <div
                                            key={i}
                                            className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm print:break-inside-avoid"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <p className="font-semibold text-slate-900">{f.name}</p>
                                                <SourceChip source={f.source} />
                                            </div>
                                            <p className="mt-2 rounded-lg bg-slate-100 px-3 py-2 font-mono text-sm text-slate-900">
                                                {f.formula}
                                            </p>
                                            <p className="mt-2 text-sm text-slate-700">{f.meaning}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {notes.connections.length > 0 && (
                            <section>
                                <SectionHeader section="connections" regenerating={regenerating} onRegenerate={regenerate} />
                                <div className="mt-3 space-y-4">
                                    {notes.connections.map((c, i) => (
                                        <div
                                            key={i}
                                            className="rounded-2xl bg-violet-50 p-5 print:break-inside-avoid print:border print:border-slate-300"
                                        >
                                            <p className="font-semibold text-violet-900">{c.ideas}</p>
                                            <p className="mt-1 text-sm text-slate-700">{c.explanation}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {notes.outline.length > 0 && (
                            <section>
                                <SectionHeader section="outline" regenerating={regenerating} onRegenerate={regenerate} />
                                <div className="mt-3 space-y-4">
                                    {notes.outline.map((o, i) => (
                                        <div
                                            key={i}
                                            className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm print:break-inside-avoid"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <p className="font-semibold text-slate-900">{o.heading}</p>
                                                <SourceChip source={o.source} />
                                            </div>
                                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                                                {o.points.map((p, j) => (
                                                    <li key={j}>{p}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {notes.reviewQuestions.length > 0 && (
                            <section className="rounded-2xl bg-sky-50 p-6 print:border print:border-slate-300">
                                <SectionHeader section="reviewQuestions" regenerating={regenerating} onRegenerate={regenerate} />
                                <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm text-slate-800">
                                    {notes.reviewQuestions.map((q, i) => (
                                        <li key={i} className="print:break-inside-avoid">
                                            <p className="font-medium">{q.question}</p>
                                            <details className="mt-2 rounded-xl bg-surface p-3">
                                                <summary className="cursor-pointer text-sm font-medium text-indigo-700">
                                                    Check your answer
                                                </summary>
                                                <p className="mt-2 text-slate-700">{q.answer}</p>
                                                <p className="mt-2 text-xs text-slate-500">Covered in: {q.sectionRef}</p>
                                            </details>
                                        </li>
                                    ))}
                                </ol>
                            </section>
                        )}

                        <p className="hidden text-xs text-slate-500 print:block">Made with EduBridge AI</p>
                    </article>
                </div>
            )}
        </div>
    );
}