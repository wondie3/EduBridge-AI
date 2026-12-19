"use client";

import { useEffect, useRef, useState } from "react";
import { Square } from "lucide-react";
import MaterialSources from "@/components/MaterialSources";
import ChatMarkdown from "@/components/ChatMarkdown";
import { useT } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/en";
import {
    DEFAULT_PREFS,
    savePrefs,
    usePrefs,
    type TutorLevel,
    type TutorTeaching,
} from "@/lib/prefs";

type ChatMessage = { role: "user" | "assistant"; content: string };

const QUICK_ACTIONS: { label: MessageKey; message: MessageKey }[] = [
    { label: "tutor.quick1", message: "tutor.quick1.message" },
    { label: "tutor.quick2", message: "tutor.quick2.message" },
    { label: "tutor.quick3", message: "tutor.quick3.message" },
];

const LEVELS: { value: TutorLevel; labelKey: MessageKey }[] = [
    { value: "beginner", labelKey: "tutor.level.beginner" },
    { value: "intermediate", labelKey: "tutor.level.intermediate" },
    { value: "advanced", labelKey: "tutor.level.advanced" },
];

const TEACHING: { value: TutorTeaching; labelKey: MessageKey }[] = [
    { value: "explain", labelKey: "tutor.teaching.explain" },
    { value: "socratic", labelKey: "tutor.teaching.socratic" },
    { value: "examples", labelKey: "tutor.teaching.examples" },
    { value: "exam", labelKey: "tutor.teaching.exam" },
];

const selectClass =
    "mt-2 w-full rounded-lg border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900 disabled:opacity-60";

export default function TutorChat() {
    const { t } = useT();
    const prefs = usePrefs();
    const current = prefs ?? DEFAULT_PREFS;

    const [material, setMaterial] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [checkMode, setCheckMode] = useState(false);
    const [streaming, setStreaming] = useState(false);
    const [error, setError] = useState("");
    const abortRef = useRef<AbortController | null>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const lastCheckRef = useRef(false);

    const materialReady = material.trim().length >= 40;

    // Keep the newest words in view, inside the chat box only.
    useEffect(() => {
        const list = listRef.current;
        if (list) list.scrollTo({ top: list.scrollHeight, behavior: "instant" });
    }, [messages]);

    // Stop any answer that is still arriving when the page is left.
    useEffect(() => {
        const ref = abortRef;
        return () => ref.current?.abort();
    }, []);

    async function send(raw: string, base: ChatMessage[] = messages, check = false) {
        const question = raw.trim();
        if (!question || streaming || !materialReady) return;

        const history: ChatMessage[] = [...base, { role: "user", content: question }];
        lastCheckRef.current = check;
        setError("");
        setInput("");
        setCheckMode(false);
        setMessages([...history, { role: "assistant", content: "" }]);
        setStreaming(true);

        const controller = new AbortController();
        abortRef.current = controller;

        try {
            const res = await fetch("/api/tutor", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    material,
                    messages: history,
                    style: current.tutorStyle,
                    level: current.tutorLevel,
                    teaching: current.tutorTeaching,
                    mode: check ? "check" : "ask",
                }),
                signal: controller.signal,
            });

            if (!res.ok || !res.body) {
                const data = await res.json().catch(() => null);
                throw new Error(typeof data?.error === "string" ? data.error : t("common.somethingWrong"));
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
            // An answer the student stopped on purpose is not an error.
            if (!controller.signal.aborted) {
                setError(e instanceof Error ? e.message : t("common.somethingWrong"));
            }
        } finally {
            abortRef.current = null;
            setStreaming(false);
            // Drop an empty answer (a failure, or stopped before any text arrived).
            setMessages((prev) => {
                const last = prev[prev.length - 1];
                return last && last.role === "assistant" && last.content === "" ? prev.slice(0, -1) : prev;
            });
        }
    }

    function retry() {
        const last = messages[messages.length - 1];
        if (!last || last.role !== "user") return;
        send(last.content, messages.slice(0, -1), lastCheckRef.current);
    }

    function clearChat() {
        abortRef.current?.abort();
        setMessages([]);
        setError("");
        setCheckMode(false);
    }

    const lastMessage = messages[messages.length - 1];
    const showQuickActions =
        !streaming && !error && lastMessage?.role === "assistant" && lastMessage.content !== "";

    return (
        <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                <MaterialSources
                    value={material}
                    onLoad={setMaterial}
                    onHandoff={(handoff) => {
                        if (handoff.question) setInput(handoff.question);
                    }}
                />
                <label htmlFor="material" className="block text-sm font-medium text-slate-700">
                    {t("tutor.material")}
                </label>
                <textarea
                    id="material"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    rows={6}
                    maxLength={40000}
                    placeholder={t("tutor.placeholder")}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-surface p-3 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <p className="mt-2 text-xs text-slate-500">{t("common.chars", { count: material.length })}</p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="tutor-level" className="block text-sm font-medium text-slate-700">
                            {t("tutor.level")}
                        </label>
                        <select
                            id="tutor-level"
                            value={current.tutorLevel}
                            disabled={!prefs}
                            onChange={(e) => savePrefs({ ...current, tutorLevel: e.target.value as TutorLevel })}
                            className={selectClass}
                        >
                            {LEVELS.map((l) => (
                                <option key={l.value} value={l.value}>
                                    {t(l.labelKey)}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="tutor-teaching" className="block text-sm font-medium text-slate-700">
                            {t("tutor.teaching")}
                        </label>
                        <select
                            id="tutor-teaching"
                            value={current.tutorTeaching}
                            disabled={!prefs}
                            onChange={(e) =>
                                savePrefs({ ...current, tutorTeaching: e.target.value as TutorTeaching })
                            }
                            className={selectClass}
                        >
                            {TEACHING.map((l) => (
                                <option key={l.value} value={l.value}>
                                    {t(l.labelKey)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-surface shadow-sm">
                <div
                    ref={listRef}
                    role="log"
                    aria-label={t("chat.conversation")}
                    aria-busy={streaming}
                    className="max-h-[28rem] min-h-48 space-y-4 overflow-y-auto p-6"
                >
                    {messages.length === 0 && (
                        <p className="text-sm text-slate-500">
                            {materialReady ? t("tutor.emptyReady") : t("tutor.emptyNotReady")}
                        </p>
                    )}

                    {messages.map((m, i) =>
                        m.role === "user" ? (
                            <div key={i} className="flex justify-end">
                                <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-indigo-600 px-4 py-3 text-sm text-white">
                                    {m.content}
                                </div>
                            </div>
                        ) : (
                            <div key={i} className="flex justify-start">
                                <div className="max-w-[85%] rounded-2xl bg-slate-100 px-4 py-3">
                                    {m.content ? (
                                        <ChatMarkdown>{m.content}</ChatMarkdown>
                                    ) : (
                                        <p className="text-sm text-slate-500">{t("tutor.thinking")}</p>
                                    )}
                                </div>
                            </div>
                        ),
                    )}
                </div>

                {showQuickActions && (
                    <div className="flex flex-wrap gap-2 px-6 pb-4">
                        {QUICK_ACTIONS.map((action) => (
                            <button
                                key={action.label}
                                type="button"
                                onClick={() => send(t(action.message))}
                                className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
                            >
                                {t(action.label)}
                            </button>
                        ))}
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="mx-6 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                    >
                        <span>{error}</span>
                        {lastMessage?.role === "user" && (
                            <button type="button" onClick={retry} className="font-medium underline">
                                {t("common.tryAgain")}
                            </button>
                        )}
                    </div>
                )}

                <div className="border-t border-slate-200 p-4">
                    <div className="mb-3 flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            aria-pressed={checkMode}
                            onClick={() => setCheckMode((v) => !v)}
                            disabled={!materialReady}
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${checkMode
                                    ? "border-indigo-500 bg-indigo-600 text-white"
                                    : "border-slate-300 bg-surface text-slate-700 hover:bg-slate-100"
                                }`}
                        >
                            {t("tutor.checkToggle")}
                        </button>
                        {checkMode && <p className="text-xs text-slate-500">{t("tutor.checkHint")}</p>}
                    </div>

                    <div className="flex items-end gap-3">
                        <label htmlFor="question" className="sr-only">
                            {checkMode ? t("tutor.labelCheck") : t("tutor.labelAsk")}
                        </label>
                        <textarea
                            id="question"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                                    e.preventDefault();
                                    send(input, messages, checkMode);
                                }
                            }}
                            rows={checkMode ? 4 : 2}
                            maxLength={2000}
                            disabled={!materialReady}
                            placeholder={checkMode ? t("tutor.phCheck") : t("tutor.phAsk")}
                            className="flex-1 rounded-xl border border-slate-300 bg-surface p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
                        />
                        {streaming ? (
                            <button
                                type="button"
                                onClick={() => abortRef.current?.abort()}
                                aria-label={t("chat.stop")}
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-700 text-white transition hover:brightness-110"
                            >
                                <Square className="h-4 w-4" aria-hidden="true" />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => send(input, messages, checkMode)}
                                disabled={!materialReady || !input.trim()}
                                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {checkMode ? t("tutor.btnCheck") : t("tutor.btnSend")}
                            </button>
                        )}
                    </div>
                </div>

                {messages.length > 0 && (
                    <div className="border-t border-slate-200 px-4 py-2 text-right">
                        <button
                            type="button"
                            onClick={clearChat}
                            className="text-xs font-medium text-slate-500 hover:text-slate-900"
                        >
                            {t("tutor.clear")}
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}