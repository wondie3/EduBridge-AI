"use client";

import { useEffect, useState } from "react";
import type { LibraryDoc } from "@/lib/files";
import { listLibrary } from "@/lib/library-client";
import type { SavedNoteMeta } from "@/lib/notes-types";
import { listSavedNotes } from "@/lib/saved-notes-client";

// The student's files and saved notes (titles only), so recommendations can point to them.
export function useSubjectMaterial(): { docs: LibraryDoc[]; notes: SavedNoteMeta[] } {
    const [material, setMaterial] = useState<{ docs: LibraryDoc[]; notes: SavedNoteMeta[] }>({
        docs: [],
        notes: [],
    });

    useEffect(() => {
        let cancelled = false;
        Promise.allSettled([listLibrary(), listSavedNotes()]).then(([docs, notes]) => {
            if (cancelled) return;
            setMaterial({
                docs: docs.status === "fulfilled" ? docs.value : [],
                notes: notes.status === "fulfilled" ? notes.value : [],
            });
        });
        return () => {
            cancelled = true;
        };
    }, []);

    return material;
}