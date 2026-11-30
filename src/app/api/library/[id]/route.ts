import { requireUser } from "@/lib/auth";
import { LIST_COLUMNS, isUuid, toDoc, type DocRow } from "@/lib/library";

type Params = { params: Promise<{ id: string }> };

const notFound = () => Response.json({ error: "File not found." }, { status: 404 });

export async function GET(_request: Request, { params }: Params) {
    const { id } = await params;
    if (!isUuid(id)) return notFound();

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { data, error } = await auth.supabase
        .from("documents")
        .select(`${LIST_COLUMNS},content`)
        .eq("id", id)
        .maybeSingle();

    if (error) {
        console.error("Library read error:", error.message);
        return Response.json({ error: "Couldn't load this file." }, { status: 500 });
    }
    if (!data) return notFound();

    const row = data as DocRow & { content: string };
    return Response.json({ document: { ...toDoc(row), content: row.content } });
}

export async function PATCH(request: Request, { params }: Params) {
    const { id } = await params;
    if (!isUuid(id)) return notFound();

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    let title = "";
    try {
        const body = await request.json();
        title = typeof body?.title === "string" ? body.title.trim().slice(0, 120) : "";
    } catch {
        return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    if (!title) {
        return Response.json({ error: "Please enter a name." }, { status: 400 });
    }

    const { data, error } = await auth.supabase
        .from("documents")
        .update({ title })
        .eq("id", id)
        .select(LIST_COLUMNS)
        .maybeSingle();

    if (error) {
        console.error("Library rename error:", error.message);
        return Response.json({ error: "Couldn't rename this file." }, { status: 500 });
    }
    if (!data) return notFound();
    return Response.json({ document: toDoc(data as DocRow) });
}

export async function DELETE(_request: Request, { params }: Params) {
    const { id } = await params;
    if (!isUuid(id)) return notFound();

    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { error, count } = await auth.supabase
        .from("documents")
        .delete({ count: "exact" })
        .eq("id", id);

    if (error) {
        console.error("Library delete error:", error.message);
        return Response.json({ error: "Couldn't delete this file." }, { status: 500 });
    }
    if (!count) return notFound();
    return Response.json({ ok: true });
}