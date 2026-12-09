"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ChatMarkdown from "@/components/ChatMarkdown";
import { setHandoff } from "@/lib/handoff";
import { streamPost } from "@/lib/stream-client";

type Props = {
    material: string;
    question: string;
    studentAnswer: string;
    correctAnswer: string;
    explanation: string;
    feedback?: string;
};

export default function MistakeExplainer({
    material,
    question,
    studentAnswer,
    correctAnswer,
    explanation,
    feedback,
}: Props) {
    const router = useRouter();
    const [text, setText] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
    const [error, setError] = useState("");
    const abortRef = useRef<AbortController | null>(null);

    // Stop an explanation that is still arriving when the page is left.
    useEffect(() => {
        const ref = abortRef;
        return () => ref.current?.abort();
    }, []);

    async function explain() {
        setStatus("loading");
        setError("");
        setText("");

        const controller = new AbortController();
        abortRef.current = controller;
        try {
            await streamPost(
                "/api/quiz/explain",
                { material, question, studentAnswer, correctAnswer, explanation, feedback },
                setText,
                controller.signal,
            );
            setStatus("done");
        } catch (e) {
            if (controller.signal.aborted) return;
            setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
            setStatus("error");
        } finally {
            abortRef.current = null;
        }
    }

    function askTutor() {
        const message =
            `I got this quiz question wrong and want to understand why.\n\n` +
            `Question: ${question}\nMy answer: ${studentAnswer}\nCorrect answer: ${correctAnswer}\n\n` +
            `Can you explain my mistake?`;
        setHandoff({ material, label: "Your quiz material", question: message });
        router.push("/tutor");
    }

    if (status === "idle" || status === "error") {
        return (
            <div className="mt-4">
                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={explain}
                        className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
                    >
                        Explain my mistake
                    </button>
                    <span className="text-xs text-slate-500">Uses one AI request.</span>
                </div>
                {status === "error" && (
                    <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                Explain my mistake
            </p>
            <div className="mt-2" aria-live="polite">
                {text ? (
                    <ChatMarkdown>{text}</ChatMarkdown>
                ) : (
                    <p className="text-sm text-slate-500">Looking through your material…</p>
                )}
            </div>
            {status === "done" && (
                <button
                    type="button"
                    onClick={askTutor}
                    className="mt-3 rounded-full bg-indigo-100 px-4 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-200"
                >
                    Ask the Tutor a follow-up
                </button>
            )}
        </div>
    );
}