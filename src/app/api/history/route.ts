import { requireUser } from "@/lib/auth";
import { isUuid } from "@/lib/library";

const MAX_RETURN = 200;
const MAX_STORED = 1000;
const MAX_BATCH = 100;
const MAX_TOPICS = 60;

type Row = {
    id: string;
    title: string;
    score: number | string;
    total: number;
    topics: unknown;
    attempted_at: string;
    subject: string | null;
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
    typeof v === "object" && v !== null;

function toAttempt(row: Row) {
    return {
        id: row.id,
        date: row.attempted_at,
        title: row.title,
        score: Number(row.score),
        total: row.total,
        topics: isRecord(row.topics) ? row.topics : {},
        ...(row.subject ? { subject: row.subject } : {}),
    };
}

// Checks one attempt from the browser and returns the row to store, or null if it is not valid.
function parseAttempt(v: unknown) {
    if (!isRecord(v)) return null;
    const { id, date, title, score, total, topics, subject } = v;

    if (typeof id !== "string" || !isUuid(id)) return null;
    if (typeof date !== "string" || Number.isNaN(Date.parse(date))) return null;
    if (typeof title !== "string" || !title.trim()) return null;
    if (typeof score !== "number" || typeof total !== "number") return null;
    if (!Number.isInteger(total) || total < 1 || total > 100) return null;
    if (!Number.isFinite(score) || score < 0 || score > total) return null;
    if (!isRecord(topics)) return null;

    const entries = Object.entries(topics);
    if (entries.length > MAX_TOPICS) return null;

    const clean: Record<string, { correct: number; total: number }> = {};
    for (const [label, result] of entries) {
        if (!isRecord(result)) return null;
        const { correct, total: topicTotal } = result;
        if (typeof correct !== "number" || typeof topicTotal !== "number") return null;
        if (!Number.isFinite(correct) || !Number.isFinite(topicTotal)) return null;
        if (correct < 0 || topicTotal < 0 || correct > topicTotal) return null;
        clean[label.slice(0, 100)] = { correct, total: topicTotal };
    }

    return {
        id,
        attempted_at: new Date(date).toISOString(),
        title: title.trim().slice(0, 200),
        score: Math.round(score * 100) / 100,
        total,
        topics: clean,
        subject: typeof subject === "string" && subject.trim() ? subject.trim().slice(0, 60) : null,
    };

}

export async function GET() {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { data, error } = await auth.supabase
        .from("quiz_attempts")
        .select("id,title,score,total,topics,attempted_at,subject")
        .order("attempted_at", { ascending: false })
        .limit(MAX_RETURN);

    if (error) {
        console.error("History read error:", error.message);
        return Response.json({ error: "Couldn't load your history." }, { status: 500 });
    }

    // Oldest first, which is the order the app expects.
    const attempts = ((data ?? []) as Row[]).reverse().map(toAttempt);
    return Response.json({ attempts });
}

export async function POST(request: Request) {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    let list: unknown;
    try {
        list = (await request.json())?.attempts;
    } catch {
        return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    if (!Array.isArray(list) || list.length === 0 || list.length > MAX_BATCH) {
        return Response.json({ error: "Nothing to save." }, { status: 400 });
    }

    const parsedRows = list.map(parseAttempt);

    if (parsedRows.some((row) => row === null)) {
        return Response.json(
            { error: "Some results were not valid." },
            { status: 400 },
        );
    }

    const rows = parsedRows.filter(
        (row): row is NonNullable<typeof row> => row !== null,
    );

    const { count, error: countError } = await auth.supabase
        .from("quiz_attempts")
        .select("id", { count: "exact", head: true });
    if (countError) {
        console.error("History count error:", countError.message);
        return Response.json({ error: "Couldn't save your results." }, { status: 500 });
    }
    if ((count ?? 0) + rows.length > MAX_STORED) {
        return Response.json(
            { error: "Your quiz history is full. Clear some history in Settings to add more." },
            { status: 409 },
        );
    }

    // Results that are already saved are skipped, so retrying is safe.
    const { error } = await auth.supabase
        .from("quiz_attempts")
        .upsert(rows, { onConflict: "id", ignoreDuplicates: true });
    if (error) {
        console.error("History save error:", error.message);
        return Response.json({ error: "Couldn't save your results." }, { status: 500 });
    }
    return Response.json({ ok: true });
}

export async function DELETE() {
    const auth = await requireUser();
    if (!auth.ok) return auth.response;

    const { error } = await auth.supabase
        .from("quiz_attempts")
        .delete()
        .eq("user_id", auth.userId);
    if (error) {
        console.error("History delete error:", error.message);
        return Response.json({ error: "Couldn't clear your history." }, { status: 500 });
    }
    return Response.json({ ok: true });
}