export type ChatMessage = { role: "user" | "assistant"; content: string };

const KEY = "edubridge:chat:v1";
const MAX_STORED = 40;

function isMessage(v: unknown): v is ChatMessage {
    if (typeof v !== "object" || v === null) return false;
    const m = v as Record<string, unknown>;
    return (m.role === "user" || m.role === "assistant") && typeof m.content === "string";
}

export function loadMessages(): ChatMessage[] {
    try {
        const raw = window.localStorage.getItem(KEY);
        if (!raw) return [];
        const data: unknown = JSON.parse(raw);
        return Array.isArray(data) ? data.filter(isMessage).slice(-MAX_STORED) : [];
    } catch {
        return [];
    }
}

export function saveMessages(messages: ChatMessage[]) {
    try {
        if (messages.length === 0) window.localStorage.removeItem(KEY);
        else window.localStorage.setItem(KEY, JSON.stringify(messages.slice(-MAX_STORED)));
    } catch {
        // Storage can be blocked or full; the chat still works for this visit.
    }
}

export function clearMessages() {
    try {
        window.localStorage.removeItem(KEY);
    } catch {
        // ignore
    }
}