"use client";

import { useState } from "react";
import Link from "next/link";
import MaterialSources from "@/components/MaterialSources";
import SlowHint from "@/components/SlowHint";
import NotesView from "@/components/NotesView";
import ExportButtons from "@/components/ExportButtons";
import NotesToFlashcards from "@/components/NotesToFlashcards";
import SubjectPicker from "@/components/SubjectPicker";
import type { SmartNotes } from "@/lib/notes-types";
import { NOTES_MODES, type NotesMode, type SectionKey } from "@/lib/notes-modes";
import { createSavedNote, updateSavedNote } from "@/lib/saved-notes-client";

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

    // Saving: "version" changes when a section is regenerated or the subject changes,
    // so the saved copy can be updated.
    const [subject, setSubject] = useState<string | null>(null);
    const [version, setVersion] = useState(0);
    const [savedId, setSavedId] = useState<string | null>(null);
    const [savedVersion, setSavedVersion] = useState<number | null>(null);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    async function handleGenerate() {
        setLoading(true);
        setError("");
        setRegenError("");
        setSaveError("");
        setNotes(null);
        setGenerated(null);
        setSavedId(null);
        setSavedVersion(null);
        setVersion(0);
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
            setVersion((v) => v + 1);
        } catch (e) {
            setRegenError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setRegenerating(null);
        }
    }

    async function handleSave() {
        if (!notes || !generated) return;
        setSaving(true);
        setSaveError("");
        try {
            if (savedId) {
                await updateSavedNote(savedId, { notes, subject });
            } else {
                const saved = await createSavedNote({
                    title: notes.title,
                    mode: generated.mode,
                    notes,
                    subject,
                });
                setSavedId(saved.id);
            }
            setSavedVersion(version);
        } catch (e) {
            setSaveError(e instanceof Error ? e.message : "Couldn't save these notes.");
        } finally {
            setSaving(false);
        }
    }

    const modeLabel = NOTES_MODES.find((m) => m.value === generated?.mode)?.label ?? "";
    const isSaved = savedId !== null && savedVersion === version;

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
                        <div className="flex flex-wrap items-center gap-3">
                            <p className="text-sm text-slate-600">
                                Style: <span className="font-medium text-slate-900">{modeLabel}</span>
                            </p>
                            <div className="w-44">
                                <SubjectPicker
                                    id="notes-subject"
                                    compact
                                    value={subject}
                                    onChange={(s) => {
                                        setSubject(s);
                                        setVersion((v) => v + 1);
                                    }}
                                />
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving || isSaved}
                                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving
                                    ? "Saving…"
                                    : isSaved
                                        ? "Saved"
                                        : savedId
                                            ? "Update saved notes"
                                            : "Save to my notes"}
                            </button>
                            <NotesToFlashcards notes={notes} />
                            <ExportButtons notes={notes} />
                        </div>
                    </div>

                    {isSaved && savedId && (
                        <p role="status" className="no-print text-sm text-emerald-800">
                            Saved.{" "}
                            <Link
                                href={`/notes/saved/${savedId}`}
                                className="font-medium text-indigo-700 hover:underline"
                            >
                                Open it
                            </Link>{" "}
                            or find it in{" "}
                            <Link href="/library?tab=notes" className="font-medium text-indigo-700 hover:underline">
                                Library, Saved notes
                            </Link>
                            .
                        </p>
                    )}

                    {saveError && (
                        <p role="alert" className="no-print rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {saveError}
                        </p>
                    )}
                    {regenError && (
                        <p role="alert" className="no-print rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {regenError}
                        </p>
                    )}

                    <NotesView notes={notes} regenerating={regenerating} onRegenerate={regenerate} />
                </div>
            )}
        </div>
    );
}