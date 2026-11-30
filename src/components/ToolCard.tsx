import Link from "next/link";
import type { LucideIcon } from "lucide-react";

type Props = {
    title: string;
    description: string;
    icon: LucideIcon;
    gradient: string; // full Tailwind classes, e.g. "from-indigo-500 to-blue-600"
    href: string;
    status: "ready" | "soon";
};

export default function ToolCard({
    title,
    description,
    icon: Icon,
    gradient,
    href,
    status,
}: Props) {
    const body = (
        <div
            className={`flex h-full flex-col rounded-2xl bg-gradient-to-br p-6 text-white shadow-sm transition-shadow ${gradient} ${status === "ready" ? "hover:shadow-lg" : "opacity-80"
                }`}
        >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-xl font-semibold">{title}</h3>
            <p className="mt-2 flex-1 text-sm text-white/90">{description}</p>
            <span className="mt-5 inline-block w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
                {status === "ready" ? "Open" : "Coming soon"}
            </span>
        </div>
    );

    return status === "ready" ? (
        <Link href={href} className="block h-full rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300">
            {body}
        </Link>
    ) : (
        <div className="h-full">{body}</div>
    );
}