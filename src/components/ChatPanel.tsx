"use client";

import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { Bot, Check, Copy, Plus, Send, Square } from "lucide-react";
import ChatMarkdown from "@/components/ChatMarkdown";
import HandoffButtons from "@/components/HandoffButtons";
import {
    clearMessages,
    loadMessages,
    saveMessages,
    type ChatMessage,
} from "@/lib/chat-store";

const MAX_INPUT = 4000;

const SUGGESTIONS = [
    "Explain photosynthesis in simple words",
    "Help me understand how derivatives work",
    "How do I write a strong thesis statement?",
    "Make me a study plan for exams in two weeks",
];

const noopSubscribe = () => () => { };

function Chat({ initialInput }: { initialInput: string }) {
    const [messages, setMessages] = useState<ChatMessage[]>(() => loadMessages());
    const [input, setInput] = useState(initialInput);
    const [streaming, setStreaming] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState<number | null>(null);
    const abortRef = useRef<AbortController | null>(null);
    const endRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Save the conversation once a reply has finished.
    useEffect(() => {
        if (!streaming) saveMessages(messages);
    }, [messages, streaming]);

    // Keep the newest text in view.
    useEffect(() => {
        if (messages.length > 0) endRef.current?.scrollIntoView({ block: "end" });
    }, [messages]);

    // Stop any reply that is still arriving when the page is left.
    useEffect(() => {
        const ref = abortRef;
        return () => ref.current?.abort();
    }, []);

    // Fill the box whenever the link carries a question: when the page opens, when the link
    // changes, and when a kept-alive copy of this page is shown again.
    useEffect(() => {
        if (!initialInput) return;
        const frame = window.requestAnimationFrame(() => {
            setInput(initialInput);
            inputRef.current?.focus();
        });
        return () => window.cancelAnimationFrame(frame);
    }, [initialInput]);

    async function send(raw: string, base: ChatMessage[] = messages) {
        const text = raw.trim();
        if (!text || streaming) return;
        if (text.length > MAX_INPUT) {
            setError(`Your message is too long (max ${MAX_INPUT.toLocaleString()} characters).`);
            return;
        }

        const history: ChatMessage[] = [...base, { role: "user", content: text }];
        setError("");
        setInput("");
        setMessages([...history, { role: "assistant", content: "" }]);
        setStreaming(true);

        const controller = new AbortController();
        abortRef.current = controller;

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: history }),
                signal: controller.signal,
            });

            if (!res.ok || !res.body) {
                const data = await res.json().catch(() => null);
                throw new Error(
                    typeof data?.error === "string"
                        ? data.error
                        : "Something went wrong. Please try again.",
                );
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let received = "";
            for (; ;) {
                const { value, done } = await reader.read();
                if (done) break;
                received += decoder.decode(value, { stream: true });
                setMessages([...history, { role: "assistant", content: received }]);
            }
        } catch (e) {
            // A reply the student stopped on purpose is not an error.
            if (!controller.signal.aborted) {
                setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
            }
        } finally {
            abortRef.current = null;
            setStreaming(false);
            // Drop an empty reply (a failure, or stopped before any text arrived).
            setMessages((prev) => {
                const last = prev[prev.length - 1];
                return last && last.role === "assistant" && last.content === "" ? prev.slice(0, -1) : prev;
            });
        }
    }

    function stop() {
        abortRef.current?.abort();
    }

    function retry() {
        const last = messages[messages.length - 1];
        if (!last || last.role !== "user") return;
        send(last.content, messages.slice(0, -1));
    }

    function newChat() {
        abortRef.current?.abort();
        clearMessages();
        setMessages([]);
        setInput("");
        setError("");
    }

    async function copy(index: number, text: string) {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(index);
            window.setTimeout(() => setCopied((c) => (c === index ? null : c)), 1500);
        } catch {
            // Clipboard can be blocked; nothing else to do.
        }
    }

    const empty = messages.length === 0;
    const lastMessage = messages[messages.length - 1];

    return (
        <div>
            {!empty && (
                <div className="mb-4 flex justify-end">
                    <button
                        type="button"
                        onClick={newChat}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        New chat
                    </button>
                </div>
            )}

            {empty ? (
                <section className="rounded-3xl border border-slate-200 bg-surface p-6 text-center shadow-sm sm:p-10">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white">
                        <Bot className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <h2 className="mt-4 text-xl font-semibold text-slate-900">
                        What would you like to learn today?
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Ask about any school or study topic. No files needed.
                    </p>
                    <div className="mt-6 grid gap-2 sm:grid-cols-2">
                        {SUGGESTIONS.map((suggestion) => (
                            <button
                                key={suggestion}
                                type="button"
                                onClick={() => send(suggestion)}
                                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                </section>
            ) : (
                <div role="log" aria-label="Conversation" aria-busy={streaming} className="space-y-5">
                    {messages.map((m, i) =>
                        m.role === "user" ? (
                            <div key={i} className="flex justify-end">
                                <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-indigo-600 px-4 py-2.5 text-sm text-white">
                                    {m.content}
                                </div>
                            </div>
                        ) : (
                            <div key={i} className="flex gap-3">
                                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                                    <Bot className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <div className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-surface px-4 py-3 shadow-sm">
                                    {m.content ? (
                                        <ChatMarkdown>{m.content}</ChatMarkdown>
                                    ) : (
                                        <p className="text-sm text-slate-500">Thinking…</p>
                                    )}
                                    {m.content && !(streaming && i === messages.length - 1) && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => copy(i, m.content)}
                                                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
                                            >
                                                {copied === i ? (
                                                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                                ) : (
                                                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                                )}
                                                {copied === i ? "Copied" : "Copy"}
                                            </button>
                                            <HandoffButtons text={m.content} />
                                        </>
                                    )}
                                </div>
                            </div>
                        ),
                    )}
                    <div ref={endRef} />
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                >
                    <span>{error}</span>
                    {lastMessage?.role === "user" && (
                        <button type="button" onClick={retry} className="font-medium underline">
                            Try again
                        </button>
                    )}
                </div>
            )}

            <div className="sticky bottom-[6.5rem] z-20 mt-6 md:bottom-4">
                <div className="flex items-end gap-2 rounded-2xl border border-edge bg-surface/85 p-2 shadow-[0_8px_30px_rgba(79,70,229,0.15)] backdrop-blur-xl">
                    <label htmlFor="chat-input" className="sr-only">
                        Message
                    </label>
                    <textarea
                        id="chat-input"
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                                e.preventDefault();
                                send(input);
                            }
                        }}
                        rows={Math.min(6, Math.max(1, input.split("\n").length))}
                        maxLength={MAX_INPUT}
                        placeholder="Ask a question…"
                        className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
                    />
                    {streaming ? (
                        <button
                            type="button"
                            onClick={stop}
                            aria-label="Stop generating"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-700 text-white transition hover:brightness-110"
                        >
                            <Square className="h-4 w-4" aria-hidden="true" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => send(input)}
                            disabled={!input.trim()}
                            aria-label="Send message"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Send className="h-4 w-4" aria-hidden="true" />
                        </button>
                    )}
                </div>
                <p className="mt-2 text-center text-xs text-slate-500">
                    AI can make mistakes, so check important facts. This chat focuses on study topics.
                </p>
            </div>
        </div>
    );
}

const placeholder = (
    <div className="h-72 animate-pulse rounded-3xl bg-slate-100" aria-hidden="true" />
);

// The saved conversation lives in this browser, so the chat is shown only after the page has
// loaded there. The starting message comes from the link, for example from "Explain it".
function ChatWithLink() {
    const params = useSearchParams();
    const question = params.get("q")?.slice(0, 500) ?? "";
    const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);

    if (!ready) return placeholder;
    return <Chat initialInput={question} />;
}

export default function ChatPanel() {
    return (
        <Suspense fallback={placeholder}>
            <ChatWithLink />
        </Suspense>
    );
}