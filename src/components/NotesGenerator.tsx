"use client";

import { useState } from "react";
import type { SmartNotes } from "@/lib/notes-types";
import MaterialSources from "@/components/MaterialSources";

export default function NotesGenerator() {
    const [material, setMaterial] = useState("");
    const [notes, setNotes] = useState<SmartNotes | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleGenerate() {
        setLoading(true);
        setError("");
        setNotes(null);
        try {
            const res = await fetch("/api/notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ material }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
            setNotes(data.notes);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-8">
            <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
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
                    className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-slate-500">{material.length} / 40000 characters</p>
                    <button
                        onClick={handleGenerate}
                        disabled={loading || material.trim().length < 40}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Creating notes…" : "Create notes"}
                    </button>
                </div>
                {error && (
                    <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}
            </section>

            {notes && (
                <article className="space-y-6" aria-live="polite">
                    <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                        <h2 className="text-2xl font-semibold text-slate-900">{notes.title}</h2>
                        <p className="mt-3 text-slate-700">{notes.summary}</p>
                    </section>

                    {notes.keyConcepts.length > 0 && (
                        <section>
                            <h3 className="text-lg font-semibold text-slate-900">Key concepts</h3>
                            <div className="mt-3 grid gap-4 sm:grid-cols-2">
                                {notes.keyConcepts.map((c, i) => (
                                    <div key={i} className="rounded-2xl bg-indigo-50 p-5">
                                        <p className="font-semibold text-indigo-900">{c.term}</p>
                                        <p className="mt-1 text-sm text-slate-700">{c.explanation}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                    {notes.connections.length > 0 && (
                        <section>
                            <h3 className="text-lg font-semibold text-slate-900">How ideas connect</h3>
                            <div className="mt-3 space-y-4">
                                {notes.connections.map((c, i) => (
                                    <div key={i} className="rounded-2xl bg-violet-50 p-5">
                                        <p className="font-semibold text-violet-900">{c.ideas}</p>
                                        <p className="mt-1 text-sm text-slate-700">{c.explanation}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                    {notes.outline.length > 0 && (
                        <section>
                            <h3 className="text-lg font-semibold text-slate-900">Outline</h3>
                            <div className="mt-3 space-y-4">
                                {notes.outline.map((o, i) => (
                                    <div
                                        key={i}
                                        className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm"
                                    >
                                        <p className="font-semibold text-slate-900">{o.heading}</p>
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
                        <section className="rounded-2xl bg-sky-50 p-6">
                            <h3 className="text-lg font-semibold text-slate-900">Review questions</h3>
                            <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm text-slate-800">
                                {notes.reviewQuestions.map((q, i) => (
                                    <li key={i}>
                                        <p className="font-medium">{q.question}</p>
                                        <details className="mt-2 rounded-xl bg-surface p-3">
                                            <summary className="cursor-pointer text-sm font-medium text-indigo-700">
                                                Check your answer
                                            </summary>
                                            <p className="mt-2 text-slate-700">{q.answer}</p>
                                            <p className="mt-2 text-xs text-slate-500">
                                                Covered in: {q.sectionRef}
                                            </p>
                                        </details>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    )}
                </article>
            )}
        </div>
    );
}