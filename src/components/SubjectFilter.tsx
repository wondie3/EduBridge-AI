"use client";

import { useT } from "@/lib/i18n";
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
    const { t } = useT();
    if (subjects.length === 0) return null;

    return (
        <div>
            <label htmlFor={id} className="sr-only">
                {t("subject.filter")}
            </label>
            <select
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="rounded-xl border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
            >
                <option value="">{t("subject.all")}</option>
                {subjects.map((s) => (
                    <option key={s} value={s}>
                        {s}
                    </option>
                ))}
                <option value={NO_SUBJECT}>{t("subject.none")}</option>
            </select>
        </div>
    );
}