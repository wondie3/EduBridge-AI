"use client";

import { Download, Printer } from "lucide-react";
import type { SmartNotes } from "@/lib/notes-types";
import { downloadTextFile, fileNameFor, notesToMarkdown } from "@/lib/notes-export";

const buttonClass =
    "inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100";

export default function ExportButtons({ notes }: { notes: SmartNotes }) {
    return (
        <>
            <button type="button" onClick={() => window.print()} className={buttonClass}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                Export PDF
            </button>
            <button
                type="button"
                onClick={() => downloadTextFile(fileNameFor(notes.title), notesToMarkdown(notes))}
                className={buttonClass}
            >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download .md
            </button>
        </>
    );
}