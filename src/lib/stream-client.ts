// Sends a request and passes the growing reply text to onText while it arrives.
export async function streamPost(
    url: string,
    body: unknown,
    onText: (fullText: string) => void,
    signal?: AbortSignal,
): Promise<void> {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal,
    });

    if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(
            typeof data?.error === "string" ? data.error : "Something went wrong. Please try again.",
        );
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let received = "";
    for (; ;) {
        const { value, done } = await reader.read();
        if (done) break;
        received += decoder.decode(value, { stream: true });
        onText(received);
    }
}