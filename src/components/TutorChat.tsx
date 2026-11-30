"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefs } from "@/lib/prefs";
import MaterialSources from "@/components/MaterialSources";

type ChatMessage = { role: "user" | "assistant"; content: string };
import ReactMarkdown, { type Components } from "react-markdown";

const markdownComponents: Components = {
    p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
    ul: ({ children }) => (
        <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>
    ),
    ol: ({ children }) => (
        <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>
    ),
    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
    code: ({ children }) => (
        <code className="rounded bg-slate-200 px-1 py-0.5 font-mono text-[0.85em]">
            {children}
        </code>
    ),
    pre: ({ children }) => (
        <pre className="mb-2 overflow-x-auto rounded-lg bg-slate-200 p-3 last:mb-0">
            {children}
        </pre>
    ),
};
export default function TutorChat() {
    const [material, setMaterial] = useState("");
    const prefs = usePrefs();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const endRef = useRef<HTMLDivElement>(null);

    const materialReady = material.trim().length >= 40;

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages, loading]);

    async function handleSend() {
        const question = input.trim();
        if (!question || loading || !materialReady) return;

        const next: ChatMessage[] = [...messages, { role: "user", content: question }];
        setMessages(next);
        setInput("");
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/tutor", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    material,
                    messages: next,
                    style: prefs?.tutorStyle ?? "standard",
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
            setMessages([...next, { role: "assistant", content: data.reply }]);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                <MaterialSources value={material} onLoad={setMaterial} />
                <label htmlFor="material" className="block text-sm font-medium text-slate-700">
                    Your study material
                </label>
                <textarea
                    id="material"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    rows={6}
                    maxLength={40000}
                    placeholder="Paste the notes or textbook section you want to ask about…"
                    className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <p className="mt-2 text-xs text-slate-500">{material.length} / 40000 characters</p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-surface shadow-sm">
                <div
                    className="max-h-[28rem] min-h-48 space-y-4 overflow-y-auto p-6"
                    aria-live="polite"
                >
                    {messages.length === 0 && (
                        <p className="text-sm text-slate-500">
                            {materialReady
                                ? "Ask your first question about the material above."
                                : "Paste your material above to start chatting with your tutor."}
                        </p>
                    )}

                    {messages.map((m, i) => (
                        <div
                            key={i}
                            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            {m.role === "user" ? (
                                <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-indigo-600 px-4 py-3 text-sm text-white">
                                    {m.content}
                                </div>
                            ) : (
                                <div className="max-w-[85%] rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-800">
                                    <ReactMarkdown components={markdownComponents}>
                                        {m.content}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </div>
                    ))}

                    {loading && (
                        <div className="flex justify-start">
                            <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-500">
                                Your tutor is thinking…
                            </div>
                        </div>
                    )}
                    <div ref={endRef} />
                </div>

                {error && (
                    <p role="alert" className="mx-6 mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <div className="flex items-end gap-3 border-t border-slate-200 p-4">
                    <label htmlFor="question" className="sr-only">
                        Your question
                    </label>
                    <textarea
                        id="question"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        rows={2}
                        maxLength={2000}
                        disabled={!materialReady}
                        placeholder="Ask a question… (Enter to send, Shift+Enter for a new line)"
                        className="flex-1 rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
                    />
                    <button
                        onClick={handleSend}
                        disabled={loading || !materialReady || !input.trim()}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Send
                    </button>
                </div>
            </section>
        </div>
    );
}