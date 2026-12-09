import { requireUser } from "@/lib/auth";
import { isUuid } from "@/lib/library";
import { isSmartNotes } from "@/lib/notes-schema";
import type { SmartNotes } from "@/lib/notes-types";
import { clipSubject } from "@/lib/subjects";
import { SAVED_LIST_COLUMNS, toMeta, type SavedRow } from "@/lib/saved-notes";

type Params = { params: Promise<{ id: string }> };

const MAX_JSON_CHARS = 150000;
const notFound = () => Response.json({ error: "Note not found." }, { status: 404 });

export async function GET(_request: Request, { params }: Params) {
    const { id } = await params;
    if (!isUuid(id)) return notFound();

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { data, error } = await auth.supabase
        .from("saved_notes")
        .select(`${SAVED_LIST_COLUMNS},content`)
        .eq("id", id)
        .maybeSingle();

    if (error) {
        console.error("Saved note read error:", error.message);
        return Response.json({ error: "Couldn't load this note." }, { status: 500 });
    }
    if (!data) return notFound();

    const row = data as SavedRow & { content: unknown };
    if (!isSmartNotes(row.content)) {
        return Response.json({ error: "This note is in a format that can't be opened." }, { status: 422 });
    }
    return Response.json({ note: { ...toMeta(row), content: row.content } });
}

export async function PATCH(request: Request, { params }: Params) {
    const { id } = await params;
    if (!isUuid(id)) return notFound();

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    let body: Record<string, unknown> = {};
    try {
        const parsed: unknown = await request.json();
        if (typeof parsed === "object" && parsed !== null) body = parsed as Record<string, unknown>;
    } catch {
        return Response.json({ error: "Invalid request." }, { status: 400 });
    }

    const update: {
        title?: string;
        content?: SmartNotes;
        subject?: string | null;
        updated_at: string;
    } = { updated_at: new Date().toISOString() };

    const notes = body.notes;
    if (notes !== undefined) {
        if (!isSmartNotes(notes) || JSON.stringify(notes).length > MAX_JSON_CHARS) {
            return Response.json({ error: "These changes couldn't be saved." }, { status: 400 });
        }
        update.content = notes;
        const fromNotes = notes.title.trim().slice(0, 200);
        if (fromNotes) update.title = fromNotes;
    }

    if (typeof body.title === "string") {
        const title = body.title.trim().slice(0, 200);
        if (!title) return Response.json({ error: "Please enter a title." }, { status: 400 });
        update.title = title;
    }

    if ("subject" in body) update.subject = clipSubject(body.subject);

    if (
        update.title === undefined &&
        update.content === undefined &&
        update.subject === undefined
    ) {
        return Response.json({ error: "Nothing to update." }, { status: 400 });
    }

    const { data, error } = await auth.supabase
        .from("saved_notes")
        .update(update)
        .eq("id", id)
        .select(SAVED_LIST_COLUMNS)
        .maybeSingle();

    if (error) {
        console.error("Saved note update error:", error.message);
        return Response.json({ error: "Couldn't save your changes." }, { status: 500 });
    }
    if (!data) return notFound();
    return Response.json({ note: toMeta(data as SavedRow) });
}

export async function DELETE(_request: Request, { params }: Params) {
    const { id } = await params;
    if (!isUuid(id)) return notFound();

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { error, count } = await auth.supabase
        .from("saved_notes")
        .delete({ count: "exact" })
        .eq("id", id);

    if (error) {
        console.error("Saved note delete error:", error.message);
        return Response.json({ error: "Couldn't delete this note." }, { status: 500 });
    }
    if (!count) return notFound();
    return Response.json({ ok: true });
}