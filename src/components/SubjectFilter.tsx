"use client";

import { NO_SUBJECT } from "@/lib/subjects";

export default function SubjectFilter({
    id,
    subjects,
    value,
    onChange,
}: {
    id: string;
    subjects: string[];
    value: string;
    onChange: (value: string) => void;
}) {
    if (subjects.length === 0) return null;

    return (
        <div>
            <label htmlFor={id} className="sr-only">
                Filter by subject
            </label>
            <select
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="rounded-xl border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
            >
                <option value="">All subjects</option>
                {subjects.map((s) => (
                    <option key={s} value={s}>
                        {s}
                    </option>
                ))}
                <option value={NO_SUBJECT}>No subject</option>
            </select>
        </div>
    );
}