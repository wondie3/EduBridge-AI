import { requireUser } from "@/lib/auth";
import { clipSubject } from "@/lib/subjects";
import { LIST_COLUMNS, toDoc, type DocRow } from "@/lib/library";
import {
    MAX_FILE_BYTES,
    MAX_LIBRARY_DOCS,
    MAX_TEXT_CHARS,
    MIN_TEXT_CHARS,
} from "@/lib/files";

export async function GET() {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { data, error } = await auth.supabase
        .from("documents")
        .select(LIST_COLUMNS)
        .order("created_at", { ascending: false })
        .limit(MAX_LIBRARY_DOCS);

    if (error) {
        console.error("Library list error:", error.message);
        return Response.json({ error: "Couldn't load your library." }, { status: 500 });
    }
    return Response.json({ documents: ((data ?? []) as DocRow[]).map(toDoc) });
}

export async function POST(request: Request) {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;

    const title = typeof b.title === "string" ? b.title.trim().slice(0, 120) : "";
    const content = typeof b.content === "string" ? b.content.trim() : "";
    const fileName = typeof b.fileName === "string" && b.fileName ? b.fileName.slice(0, 200) : null;
    const mimeType = typeof b.mimeType === "string" && b.mimeType ? b.mimeType.slice(0, 100) : null;
    const sizeBytes =
        typeof b.sizeBytes === "number" &&
            Number.isInteger(b.sizeBytes) &&
            b.sizeBytes >= 0 &&
            b.sizeBytes <= MAX_FILE_BYTES
            ? b.sizeBytes
            : null;
    const truncated = b.truncated === true;
    const subject = clipSubject(b.subject);

    if (!title) {
        return Response.json({ error: "Please give this file a name." }, { status: 400 });
    }
    if (content.length < MIN_TEXT_CHARS) {
        return Response.json(
            { error: `There isn't enough text to save (at least ${MIN_TEXT_CHARS} characters).` },
            { status: 400 },
        );
    }
    if (content.length > MAX_TEXT_CHARS) {
        return Response.json(
            { error: `That's too long to save (max ${MAX_TEXT_CHARS.toLocaleString()} characters).` },
            { status: 400 },
        );
    }

    const { count, error: countError } = await auth.supabase
        .from("documents")
        .select("id", { count: "exact", head: true });
    if (countError) {
        console.error("Library count error:", countError.message);
        return Response.json({ error: "Couldn't save to your library." }, { status: 500 });
    }
    if ((count ?? 0) >= MAX_LIBRARY_DOCS) {
        return Response.json(
            { error: `Your library is full (${MAX_LIBRARY_DOCS} files). Delete one to add another.` },
            { status: 409 },
        );
    }

    const { data, error } = await auth.supabase
        .from("documents")
        .insert({
            title,
            content,
            file_name: fileName,
            mime_type: mimeType,
            size_bytes: sizeBytes,
            char_count: content.length,
            truncated,
            subject,
        })
        .select(LIST_COLUMNS)
        .single();

    if (error || !data) {
        console.error("Library insert error:", error?.message);
        return Response.json({ error: "Couldn't save to your library." }, { status: 500 });
    }
    return Response.json({ document: toDoc(data as DocRow) }, { status: 201 });
}