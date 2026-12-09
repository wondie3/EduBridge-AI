"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import SubjectFilter from "@/components/SubjectFilter";
import { NOTES_MODES } from "@/lib/notes-modes";
import { MAX_SAVED_NOTES, type SavedNoteMeta } from "@/lib/notes-types";
import { useLearningProfile } from "@/lib/profile-store";
import { deleteSavedNote, listSavedNotes } from "@/lib/saved-notes-client";
import { matchesSubject, subjectOptions } from "@/lib/subjects";

export default function SavedNotesList() {
    const { profile } = useLearningProfile();
    const [notes, setNotes] = useState<SavedNoteMeta[] | null>(null);
    const [error, setError] = useState("");
    const [subjectFilter, setSubjectFilter] = useState("");

    useEffect(() => {
        let cancelled = false;
        listSavedNotes()
            .then((list) => {
                if (!cancelled) setNotes(list);
            })
            .catch((e) => {
                if (!cancelled) {
                    setNotes([]);
                    setError(e instanceof Error ? e.message : "Couldn't load your saved notes.");
                }
            });
        return () => {
            cancelled = true;
        };
    }, []);

    async function handleDelete(note: SavedNoteMeta) {
        if (!window.confirm(`Delete "${note.title}"? This can't be undone.`)) return;
        try {
            await deleteSavedNote(note.id);
            setNotes((prev) => prev?.filter((n) => n.id !== note.id) ?? prev);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Couldn't delete this note.");
        }
    }

    if (notes === null) {
        return <div className="h-40 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />;
    }

    const subjectList = subjectOptions(profile.subjects, notes);
    const visible = notes.filter((n) => matchesSubject(n.subject, subjectFilter));

    return (
        <div className="space-y-4">
            {error && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            {notes.length === 0 && !error && (
                <div className="rounded-2xl border border-slate-200 bg-surface p-8 text-center">
                    <p className="font-medium text-slate-900">No saved notes yet</p>
                    <p className="mt-1 text-sm text-slate-600">
                        Create notes in Smart Notes and choose <span className="font-medium">Save to my notes</span>.
                    </p>
                    <Link
                        href="/notes"
                        className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        Make notes
                    </Link>
                </div>
            )}

            {notes.length > 0 && (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-slate-600">
                            {subjectFilter ? `${visible.length} of ${notes.length}` : notes.length} of{" "}
                            {MAX_SAVED_NOTES} saved notes
                        </p>
                        <SubjectFilter
                            id="notes-subject-filter"
                            subjects={subjectList}
                            value={subjectFilter}
                            onChange={setSubjectFilter}
                        />
                    </div>

                    {visible.length === 0 ? (
                        <p className="text-center text-sm text-slate-600">No notes match this subject.</p>
                    ) : (
                        <ul className="space-y-3">
                            {visible.map((note) => (
                                <li
                                    key={note.id}
                                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm"
                                >
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={`/notes/saved/${note.id}`}
                                            className="block truncate font-medium text-slate-900 hover:text-indigo-700"
                                        >
                                            {note.title}
                                        </Link>
                                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                                            {note.subject && (
                                                <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-semibold text-indigo-700">
                                                    {note.subject}
                                                </span>
                                            )}
                                            <span>
                                                {NOTES_MODES.find((m) => m.value === note.mode)?.label ?? "Notes"} · Updated{" "}
                                                {new Date(note.updatedAt).toLocaleDateString(undefined, {
                                                    month: "short",
                                                    day: "numeric",
                                                    year: "numeric",
                                                })}
                                            </span>
                                        </p>
                                    </div>
                                    <Link
                                        href={`/notes/saved/${note.id}`}
                                        className="rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-200"
                                    >
                                        Open
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(note)}
                                        aria-label={`Delete ${note.title}`}
                                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"
                                    >
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </div>
    );
}