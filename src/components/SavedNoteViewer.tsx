"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import NotesView from "@/components/NotesView";
import ExportButtons from "@/components/ExportButtons";
import NotesToFlashcards from "@/components/NotesToFlashcards";
import SubjectPicker from "@/components/SubjectPicker";
import { cleanNotes } from "@/lib/notes-export";
import { NOTES_MODES } from "@/lib/notes-modes";
import type { SavedNote, SmartNotes } from "@/lib/notes-types";
import { deleteSavedNote, loadSavedNote, updateSavedNote } from "@/lib/saved-notes-client";

const secondaryButton =
    "rounded-xl border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";

export default function SavedNoteViewer({ id }: { id: string }) {
    const router = useRouter();
    const [note, setNote] = useState<SavedNote | null>(null);
    const [draft, setDraft] = useState<SmartNotes | null>(null);
    const [savedJson, setSavedJson] = useState("");
    const [subject, setSubject] = useState<string | null>(null);
    const [savedSubject, setSavedSubject] = useState<string | null>(null);
    const [editing, setEditing] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [justSaved, setJustSaved] = useState(false);

    useEffect(() => {
        let cancelled = false;
        loadSavedNote(id)
            .then((loaded) => {
                if (cancelled) return;
                setNote(loaded);
                setDraft(loaded.content);
                setSavedJson(JSON.stringify(loaded.content));
                setSubject(loaded.subject);
                setSavedSubject(loaded.subject);
            })
            .catch((e) => {
                if (!cancelled) setLoadError(e instanceof Error ? e.message : "Couldn't load this note.");
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    if (loadError) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="font-semibold text-red-800">{loadError}</p>
                <Link
                    href="/library?tab=notes"
                    className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    Back to Library
                </Link>
            </div>
        );
    }

    if (!note || !draft) {
        return <div className="h-64 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />;
    }

    const dirty = JSON.stringify(draft) !== savedJson || subject !== savedSubject;
    const modeLabel = NOTES_MODES.find((m) => m.value === note.mode)?.label ?? "";

    function finishEditing() {
        setDraft((current) => (current ? cleanNotes(current) : current));
        setEditing(false);
    }

    async function handleSave() {
        if (!draft) return;
        const cleaned = cleanNotes(draft);
        setSaving(true);
        setError("");
        try {
            await updateSavedNote(id, { notes: cleaned, subject });
            setDraft(cleaned);
            setSavedJson(JSON.stringify(cleaned));
            setSavedSubject(subject);
            setJustSaved(true);
            window.setTimeout(() => setJustSaved(false), 2500);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Couldn't save your changes.");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!window.confirm("Delete these notes? This can't be undone.")) return;
        try {
            await deleteSavedNote(id);
            router.push("/library?tab=notes");
        } catch (e) {
            setError(e instanceof Error ? e.message : "Couldn't delete this note.");
        }
    }

    return (
        <div className="space-y-4">
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/library?tab=notes"
                    className="text-sm font-medium text-indigo-700 hover:underline"
                >
                    ← Saved notes
                </Link>
                <div className="flex flex-wrap items-center gap-3">
                    <p className="text-sm text-slate-600">
                        Style: <span className="font-medium text-slate-900">{modeLabel}</span>
                    </p>
                    <div className="w-44">
                        <SubjectPicker id="saved-note-subject" compact value={subject} onChange={setSubject} />
                    </div>
                </div>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2">
                {editing ? (
                    <button type="button" onClick={finishEditing} className={secondaryButton}>
                        Done editing
                    </button>
                ) : (
                    <button type="button" onClick={() => setEditing(true)} className={secondaryButton}>
                        Edit
                    </button>
                )}
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving || !dirty}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? "Saving…" : justSaved ? "Saved" : "Save changes"}
                </button>
                <NotesToFlashcards notes={draft} />
                <ExportButtons notes={draft} />
                <button
                    type="button"
                    onClick={handleDelete}
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
                >
                    Delete
                </button>
            </div>

            {dirty && !saving && (
                <p role="status" className="no-print text-xs text-amber-800">
                    You have unsaved changes.
                </p>
            )}
            {editing && (
                <p className="no-print text-xs text-slate-500">
                    Edit any text, or remove items you don&apos;t need. Choose Save changes when you&apos;re
                    done.
                </p>
            )}
            {error && (
                <p role="alert" className="no-print rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            <NotesView notes={draft} editing={editing} onChange={setDraft} />
        </div>
    );
}