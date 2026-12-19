"use client";

import { useEffect } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import { useT } from "@/lib/i18n";
import type { SmartNotes } from "@/lib/notes-types";
import { SECTION_LABEL_KEYS, type SectionKey } from "@/lib/notes-modes";

const replaceAt = <T,>(list: T[], index: number, item: T): T[] =>
    list.map((x, i) => (i === index ? item : x));

const removeAt = <T,>(list: T[], index: number): T[] => list.filter((_, i) => i !== index);

function SourceChip({ source }: { source: string }) {
    if (!source.trim()) return null;
    return (
        <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
            {source}
        </span>
    );
}

const fieldClass =
    "w-full rounded-lg border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

function Editable({
    value,
    editing,
    onChange,
    label,
    multiline = false,
    as: Tag = "p",
    className = "",
}: {
    value: string;
    editing: boolean;
    onChange: (value: string) => void;
    label: string;
    multiline?: boolean;
    as?: "p" | "span" | "h2";
    className?: string;
}) {
    if (!editing) return <Tag className={className}>{value}</Tag>;

    if (multiline) {
        const rows = Math.min(12, Math.max(2, Math.ceil(value.length / 70) + value.split("\n").length - 1));
        return (
            <textarea
                aria-label={label}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                rows={rows}
                className={fieldClass}
            />
        );
    }
    return (
        <input
            aria-label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={fieldClass}
        />
    );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className="no-print shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
        >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
    );
}

function SectionHeader({
    section,
    regenerating,
    onRegenerate,
}: {
    section: SectionKey;
    regenerating: SectionKey | null;
    onRegenerate?: (section: SectionKey) => void;
}) {
    const { t } = useT();
    const busy = regenerating === section;
    return (
        <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-slate-900">{t(SECTION_LABEL_KEYS[section])}</h3>
            {onRegenerate && (
                <button
                    type="button"
                    onClick={() => onRegenerate(section)}
                    disabled={regenerating !== null}
                    className="no-print inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} aria-hidden="true" />
                    {busy ? t("nv.regenerating") : t("nv.regenerate")}
                </button>
            )}
        </div>
    );
}

type Props = {
    notes: SmartNotes;
    editing?: boolean;
    onChange?: (notes: SmartNotes) => void;
    regenerating?: SectionKey | null;
    onRegenerate?: (section: SectionKey) => void;
};

export default function NotesView({
    notes,
    editing = false,
    onChange,
    regenerating = null,
    onRegenerate,
}: Props) {
    const { t } = useT();
    const canEdit = editing && Boolean(onChange);
    const update = (patch: Partial<SmartNotes>) => onChange?.({ ...notes, ...patch });
    const header = (section: SectionKey) => (
        <SectionHeader
            section={section}
            regenerating={regenerating}
            onRegenerate={canEdit ? undefined : onRegenerate}
        />
    );

    // Printing: always print in light colours and show the review answers.
    useEffect(() => {
        let wasDark = false;
        let opened: HTMLDetailsElement[] = [];

        const before = () => {
            const root = document.documentElement;
            wasDark = root.classList.contains("dark");
            if (wasDark) root.classList.remove("dark");
            opened = Array.from(
                document.querySelectorAll<HTMLDetailsElement>("#notes-print details"),
            ).filter((d) => !d.open);
            opened.forEach((d) => {
                d.open = true;
            });
        };
        const after = () => {
            if (wasDark) document.documentElement.classList.add("dark");
            wasDark = false;
            opened.forEach((d) => {
                d.open = false;
            });
            opened = [];
        };

        window.addEventListener("beforeprint", before);
        window.addEventListener("afterprint", after);
        return () => {
            window.removeEventListener("beforeprint", before);
            window.removeEventListener("afterprint", after);
            after();
        };
    }, []);

    return (
        <article id="notes-print" className="space-y-6" aria-live={canEdit ? "off" : "polite"}>
            <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
                <Editable
                    as="h2"
                    editing={canEdit}
                    label={t("nv.label.title")}
                    value={notes.title}
                    onChange={(v) => update({ title: v })}
                    className="text-2xl font-semibold text-slate-900"
                />
                <div className="mt-3">
                    {header("summary")}
                    <div className="mt-2">
                        <Editable
                            multiline
                            editing={canEdit}
                            label={t("nv.section.summary")}
                            value={notes.summary}
                            onChange={(v) => update({ summary: v })}
                            className="whitespace-pre-line text-slate-700"
                        />
                    </div>
                </div>
            </section>

            {notes.examFocus.length > 0 && (
                <section>
                    {header("examFocus")}
                    <div className="mt-3 space-y-3">
                        {notes.examFocus.map((e, i) => (
                            <div
                                key={i}
                                className="rounded-2xl bg-amber-50 p-5 print:break-inside-avoid print:border print:border-slate-300"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                        <Editable
                                            editing={canEdit}
                                            label={t("nv.label.topic")}
                                            value={e.topic}
                                            onChange={(v) =>
                                                update({ examFocus: replaceAt(notes.examFocus, i, { ...e, topic: v }) })
                                            }
                                            className="font-semibold text-amber-900"
                                        />
                                    </div>
                                    {canEdit ? (
                                        <RemoveButton
                                            label={t("nv.remove", { name: e.topic })}
                                            onClick={() => update({ examFocus: removeAt(notes.examFocus, i) })}
                                        />
                                    ) : (
                                        <SourceChip source={e.source} />
                                    )}
                                </div>
                                <div className="mt-1">
                                    <Editable
                                        multiline
                                        editing={canEdit}
                                        label={t("nv.label.why")}
                                        value={e.why}
                                        onChange={(v) =>
                                            update({ examFocus: replaceAt(notes.examFocus, i, { ...e, why: v }) })
                                        }
                                        className="text-sm text-slate-700"
                                    />
                                </div>
                            </div>
                        ))}
                        <p className="text-xs text-slate-500">{t("nv.examNote")}</p>
                    </div>
                </section>
            )}

            {notes.keyConcepts.length > 0 && (
                <section>
                    {header("keyConcepts")}
                    <div className="mt-3 rounded-2xl bg-indigo-50 p-2 sm:p-3 print:border print:border-slate-300">
                        <ul className="divide-y divide-indigo-200">
                            {notes.keyConcepts.map((c, i) => (
                                <li key={i} className="px-3 py-4 print:break-inside-avoid">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0 flex-1">
                                            <Editable
                                                editing={canEdit}
                                                label={t("nv.label.term")}
                                                value={c.term}
                                                onChange={(v) =>
                                                    update({
                                                        keyConcepts: replaceAt(notes.keyConcepts, i, { ...c, term: v }),
                                                    })
                                                }
                                                className="font-semibold text-indigo-900"
                                            />
                                        </div>
                                        {canEdit ? (
                                            <RemoveButton
                                                label={t("nv.remove", { name: c.term })}
                                                onClick={() => update({ keyConcepts: removeAt(notes.keyConcepts, i) })}
                                            />
                                        ) : (
                                            <SourceChip source={c.source} />
                                        )}
                                    </div>
                                    <div className="mt-1">
                                        <Editable
                                            multiline
                                            editing={canEdit}
                                            label={t("nv.label.explanation")}
                                            value={c.explanation}
                                            onChange={(v) =>
                                                update({
                                                    keyConcepts: replaceAt(notes.keyConcepts, i, { ...c, explanation: v }),
                                                })
                                            }
                                            className="text-sm text-slate-700"
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {notes.formulas.length > 0 && (
                <section>
                    {header("formulas")}
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                        {notes.formulas.map((f, i) => (
                            <div
                                key={i}
                                className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm print:break-inside-avoid"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                        <Editable
                                            editing={canEdit}
                                            label={t("nv.label.formulaName")}
                                            value={f.name}
                                            onChange={(v) =>
                                                update({ formulas: replaceAt(notes.formulas, i, { ...f, name: v }) })
                                            }
                                            className="font-semibold text-slate-900"
                                        />
                                    </div>
                                    {canEdit ? (
                                        <RemoveButton
                                            label={t("nv.remove", { name: f.name })}
                                            onClick={() => update({ formulas: removeAt(notes.formulas, i) })}
                                        />
                                    ) : (
                                        <SourceChip source={f.source} />
                                    )}
                                </div>
                                <div className="mt-2">
                                    {canEdit ? (
                                        <Editable
                                            editing
                                            label={t("nv.label.formula")}
                                            value={f.formula}
                                            onChange={(v) =>
                                                update({ formulas: replaceAt(notes.formulas, i, { ...f, formula: v }) })
                                            }
                                        />
                                    ) : (
                                        <p className="rounded-lg bg-slate-100 px-3 py-2 font-mono text-sm text-slate-900">
                                            {f.formula}
                                        </p>
                                    )}
                                </div>
                                <div className="mt-2">
                                    <Editable
                                        multiline
                                        editing={canEdit}
                                        label={t("nv.label.meaning")}
                                        value={f.meaning}
                                        onChange={(v) =>
                                            update({ formulas: replaceAt(notes.formulas, i, { ...f, meaning: v }) })
                                        }
                                        className="text-sm text-slate-700"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {notes.connections.length > 0 && (
                <section>
                    {header("connections")}
                    <div className="mt-3 rounded-2xl bg-violet-50 p-2 sm:p-3 print:border print:border-slate-300">
                        <ul className="divide-y divide-violet-200">
                            {notes.connections.map((c, i) => (
                                <li key={i} className="px-3 py-4 print:break-inside-avoid">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0 flex-1">
                                            <Editable
                                                editing={canEdit}
                                                label={t("nv.label.ideas")}
                                                value={c.ideas}
                                                onChange={(v) =>
                                                    update({
                                                        connections: replaceAt(notes.connections, i, { ...c, ideas: v }),
                                                    })
                                                }
                                                className="font-semibold text-violet-900"
                                            />
                                        </div>
                                        {canEdit && (
                                            <RemoveButton
                                                label={t("nv.remove", { name: c.ideas })}
                                                onClick={() => update({ connections: removeAt(notes.connections, i) })}
                                            />
                                        )}
                                    </div>
                                    <div className="mt-1">
                                        <Editable
                                            multiline
                                            editing={canEdit}
                                            label={t("nv.label.how")}
                                            value={c.explanation}
                                            onChange={(v) =>
                                                update({
                                                    connections: replaceAt(notes.connections, i, { ...c, explanation: v }),
                                                })
                                            }
                                            className="text-sm text-slate-700"
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {notes.outline.length > 0 && (
                <section>
                    {header("outline")}
                    <div className="mt-3 space-y-4">
                        {notes.outline.map((o, i) => (
                            <div
                                key={i}
                                className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm print:break-inside-avoid"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                        <Editable
                                            editing={canEdit}
                                            label={t("nv.label.heading")}
                                            value={o.heading}
                                            onChange={(v) =>
                                                update({ outline: replaceAt(notes.outline, i, { ...o, heading: v }) })
                                            }
                                            className="font-semibold text-slate-900"
                                        />
                                    </div>
                                    {canEdit ? (
                                        <RemoveButton
                                            label={t("nv.remove", { name: o.heading })}
                                            onClick={() => update({ outline: removeAt(notes.outline, i) })}
                                        />
                                    ) : (
                                        <SourceChip source={o.source} />
                                    )}
                                </div>
                                {canEdit ? (
                                    <div className="mt-2">
                                        <Editable
                                            multiline
                                            editing
                                            label={t("nv.label.points")}
                                            value={o.points.join("\n")}
                                            onChange={(v) =>
                                                update({
                                                    outline: replaceAt(notes.outline, i, { ...o, points: v.split("\n") }),
                                                })
                                            }
                                        />
                                        <p className="mt-1 text-xs text-slate-500">{t("nv.onePerLine")}</p>
                                    </div>
                                ) : (
                                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                                        {o.points.map((p, j) => (
                                            <li key={j}>{p}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {notes.reviewQuestions.length > 0 && (
                <section className="rounded-2xl bg-sky-50 p-6 print:border print:border-slate-300">
                    {header("reviewQuestions")}
                    <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm text-slate-800">
                        {notes.reviewQuestions.map((q, i) => (
                            <li key={i} className="print:break-inside-avoid">
                                {canEdit ? (
                                    <div className="space-y-2">
                                        <div className="flex items-start gap-2">
                                            <div className="min-w-0 flex-1">
                                                <Editable
                                                    multiline
                                                    editing
                                                    label={t("deck.question")}
                                                    value={q.question}
                                                    onChange={(v) =>
                                                        update({
                                                            reviewQuestions: replaceAt(notes.reviewQuestions, i, {
                                                                ...q,
                                                                question: v,
                                                            }),
                                                        })
                                                    }
                                                />
                                            </div>
                                            <RemoveButton
                                                label={t("nv.removeQuestion", { n: i + 1 })}
                                                onClick={() =>
                                                    update({ reviewQuestions: removeAt(notes.reviewQuestions, i) })
                                                }
                                            />
                                        </div>
                                        <Editable
                                            multiline
                                            editing
                                            label={t("deck.answer")}
                                            value={q.answer}
                                            onChange={(v) =>
                                                update({
                                                    reviewQuestions: replaceAt(notes.reviewQuestions, i, {
                                                        ...q,
                                                        answer: v,
                                                    }),
                                                })
                                            }
                                        />
                                    </div>
                                ) : (
                                    <>
                                        <p className="font-medium">{q.question}</p>
                                        <details className="mt-2 rounded-xl bg-surface p-3">
                                            <summary className="cursor-pointer text-sm font-medium text-indigo-700">
                                                {t("nv.check")}
                                            </summary>
                                            <p className="mt-2 text-slate-700">{q.answer}</p>
                                            <p className="mt-2 text-xs text-slate-500">
                                                {t("nv.coveredIn", { ref: q.sectionRef })}
                                            </p>
                                        </details>
                                    </>
                                )}
                            </li>
                        ))}
                    </ol>
                </section>
            )}

            <p className="hidden text-xs text-slate-500 print:block">{t("nv.madeWith")}</p>
        </article>
    );
}