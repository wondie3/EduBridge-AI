"use client";

import Link from "next/link";
import { useLearningProfile } from "@/lib/profile-store";

type Props = {
    id: string;
    value: string | null;
    onChange: (subject: string | null) => void;
    label?: string; // visible label; leave out for compact uses
    compact?: boolean;
    disabled?: boolean;
};

export default function SubjectPicker({
    id,
    value,
    onChange,
    label,
    compact = false,
    disabled = false,
}: Props) {
    const { profile } = useLearningProfile();
    const current = value ?? "";
    // A subject removed from the profile later still shows on items that already use it.
    const extra =
        current && !profile.subjects.some((s) => s.toLowerCase() === current.toLowerCase())
            ? [current]
            : [];
    const options = [...profile.subjects, ...extra];

    if (options.length === 0) {
        return compact ? null : (
            <p className="text-xs text-slate-500">
                <Link href="/profile" className="font-medium text-indigo-700 hover:underline">
                    Add your subjects
                </Link>{" "}
                in your profile to organize your material by subject.
            </p>
        );
    }

    return (
        <div className="min-w-0">
            <label
                htmlFor={id}
                className={label ? "block text-sm font-medium text-slate-700" : "sr-only"}
            >
                {label ?? "Subject"}
            </label>
            <select
                id={id}
                value={current}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value || null)}
                className={`w-full rounded-lg border border-slate-300 bg-surface text-slate-900 disabled:opacity-60 ${label ? "mt-2" : ""
                    } ${compact ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm"}`}
            >
                <option value="">No subject</option>
                {options.map((s) => (
                    <option key={s} value={s}>
                        {s}
                    </option>
                ))}
            </select>
        </div>
    );
}