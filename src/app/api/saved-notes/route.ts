import { requireUser } from "@/lib/auth";
import { isNotesMode } from "@/lib/notes-modes";
import { isSmartNotes } from "@/lib/notes-schema";
import { MAX_SAVED_NOTES } from "@/lib/notes-types";
import { clipSubject } from "@/lib/subjects";
import { SAVED_LIST_COLUMNS, toMeta, type SavedRow } from "@/lib/saved-notes";

const MAX_JSON_CHARS = 150000;

export async function GET() {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { data, error } = await auth.supabase
        .from("saved_notes")
        .select(SAVED_LIST_COLUMNS)
        .order("updated_at", { ascending: false })
        .limit(MAX_SAVED_NOTES);

    if (error) {
        console.error("Saved notes list error:", error.message);
        return Response.json({ error: "Couldn't load your saved notes." }, { status: 500 });
    }
    return Response.json({ notes: ((data ?? []) as SavedRow[]).map(toMeta) });
}

export async function POST(request: Request) {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    let body: Record<string, unknown> = {};
    try {
        const parsed: unknown = await request.json();
        if (typeof parsed === "object" && parsed !== null) body = parsed as Record<string, unknown>;
    } catch {
        return Response.json({ error: "Invalid request." }, { status: 400 });
    }

    const notes = body.notes;
    if (!isSmartNotes(notes)) {
        return Response.json({ error: "These notes couldn't be saved." }, { status: 400 });
    }
    if (JSON.stringify(notes).length > MAX_JSON_CHARS) {
        return Response.json({ error: "These notes are too large to save." }, { status: 400 });
    }

    const title = (typeof body.title === "string" ? body.title : notes.title).trim().slice(0, 200);
    const mode = isNotesMode(body.mode) ? body.mode : null;
    const subject = clipSubject(body.subject);
    if (!title || !mode) {
        return Response.json({ error: "Please give these notes a title." }, { status: 400 });
    }

    const { count, error: countError } = await auth.supabase
        .from("saved_notes")
        .select("id", { count: "exact", head: true });
    if (countError) {
        console.error("Saved notes count error:", countError.message);
        return Response.json({ error: "Couldn't save these notes." }, { status: 500 });
    }
    if ((count ?? 0) >= MAX_SAVED_NOTES) {
        return Response.json(
            { error: `You've reached ${MAX_SAVED_NOTES} saved notes. Delete one to save another.` },
            { status: 409 },
        );
    }

    const { data, error } = await auth.supabase
        .from("saved_notes")
        .insert({ title, mode, content: notes, subject })
        .select(SAVED_LIST_COLUMNS)
        .single();

    if (error || !data) {
        console.error("Saved notes insert error:", error?.message);
        return Response.json({ error: "Couldn't save these notes." }, { status: 500 });
    }
    return Response.json({ note: toMeta(data as SavedRow) }, { status: 201 });
}