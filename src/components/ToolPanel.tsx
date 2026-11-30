import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

type Theme = "indigo" | "navy" | "amber" | "purple";

type ThemeStyles = {
    surface: string;
    gradient?: string;
    eyebrow: string;
    title: string;
    body: string;
    chip: string;
    button: string;
};

const themes: Record<Theme, ThemeStyles> = {
    indigo: {
        surface: "border border-indigo-100 bg-surface shadow-[6px_6px_0_0_rgba(99,102,241,0.2)]",
        eyebrow: "text-slate-500",
        title: "text-indigo-700",
        body: "text-slate-600",
        chip: "bg-indigo-50 text-indigo-700",
        button: "bg-indigo-600 text-white hover:bg-indigo-700",
    },
    navy: {
        surface: "shadow-lg shadow-sky-200",
        gradient: "from-[#0b1f5c] via-[#124b8f] to-[#1fb6d4]",
        eyebrow: "text-white/85",
        title: "text-white",
        body: "text-white/85",
        chip: "bg-white/15 text-white",
        button: "bg-surface text-indigo-950 hover:bg-cyan-50",
    },
    amber: {
        surface: "border border-amber-200 bg-amber-50 shadow-[6px_6px_0_0_rgba(245,158,11,0.35)]",
        eyebrow: "text-slate-500",
        title: "text-amber-700",
        body: "text-slate-700",
        chip: "bg-amber-100 text-amber-800",
        button: "bg-amber-500 text-black hover:bg-amber-400",
    },
    purple: {
        surface: "shadow-lg shadow-violet-200",
        gradient: "from-[#5b21b6] via-[#7c3aed] to-[#a78bfa]",
        eyebrow: "text-white/85",
        title: "text-white",
        body: "text-white/85",
        chip: "bg-white/20 text-white",
        button: "bg-surface text-violet-700 hover:bg-violet-50",
    },
};

type Props = {
    theme: Theme;
    eyebrow: string;
    title: string;
    description: string;
    chips: string[];
    href: string;
    cta: string;
    art: ReactNode;
    reverse?: boolean;
};

export default function ToolPanel({
    theme,
    eyebrow,
    title,
    description,
    chips,
    href,
    cta,
    art,
    reverse = false,
}: Props) {
    const t = themes[theme];
    // Dark side of the gradient always sits behind the text.
    const direction = reverse ? "bg-gradient-to-l" : "bg-gradient-to-r";
    const background = t.gradient ? `${direction} ${t.gradient}` : "";

    return (
        <article
            className={`flex flex-col overflow-hidden rounded-3xl ${t.surface} ${background} ${reverse ? "md:flex-row-reverse" : "md:flex-row"
                }`}
        >
            <div className="flex flex-col justify-center p-6 sm:p-8 md:w-1/2">
                <p className={`text-sm font-semibold uppercase tracking-[0.2em] ${t.eyebrow}`}>
                    {eyebrow}
                </p>
                <h3
                    className={`mt-1 text-4xl font-extrabold uppercase tracking-tight sm:text-5xl ${t.title}`}
                >
                    {title}
                </h3>
                <p className={`mt-3 max-w-md text-sm sm:text-base ${t.body}`}>{description}</p>

                <ul className="mt-4 flex flex-wrap gap-2">
                    {chips.map((chip) => (
                        <li key={chip} className={`rounded-full px-3 py-1 text-xs font-medium ${t.chip}`}>
                            {chip}
                        </li>
                    ))}
                </ul>

                <Link
                    href={href}
                    className={`mt-6 inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors ${t.button}`}
                >
                    {cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
            </div>

            <div aria-hidden="true" className="relative h-52 md:h-auto md:min-h-[17rem] md:w-1/2">
                {art}
            </div>
        </article>
    );
}