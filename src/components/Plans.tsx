import { connection } from "next/server";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CHAT_MESSAGES_PER_HOUR, REQUESTS_PER_HOUR } from "@/lib/limits";
import WaitlistButton from "@/components/WaitlistButton";
import { MAX_FILE_BYTES, MAX_LIBRARY_DOCS } from "@/lib/files";

const freeFeatures = [
    "Smart Notes, AI Tutor, Quiz Generator, and Learning Insights",
    `${REQUESTS_PER_HOUR} AI requests per hour`,
    "Quiz history saved on this device",
    `A library of up to ${MAX_LIBRARY_DOCS} files, up to ${MAX_FILE_BYTES / (1024 * 1024)} MB each`,
    `${CHAT_MESSAGES_PER_HOUR} AI Chat messages per hour`,
];

const proFeatures = [
    "A higher hourly AI request limit",
    "Larger file uploads",
    "A bigger cloud library",
    "Quiz history synced across devices",
];

function FeatureList({ items }: { items: string[] }) {
    return (
        <ul className="mt-5 space-y-3">
            {items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    {item}
                </li>
            ))}
        </ul>
    );
}

export default async function Plans() {
    await connection();

    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    const meta = (data.user?.user_metadata ?? {}) as Record<string, unknown>;
    const joined = meta.pro_waitlist === true;

    return (
        <div className="grid gap-6 md:grid-cols-2">
            <section
                aria-labelledby="free-plan"
                className="rounded-2xl border-2 border-indigo-300 bg-surface p-6 shadow-sm"
            >
                <div className="flex items-center justify-between gap-3">
                    <h2 id="free-plan" className="text-xl font-bold text-slate-900">
                        Free
                    </h2>
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                        Current plan
                    </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">Everything you need to start studying smarter.</p>
                <FeatureList items={freeFeatures} />
            </section>

            <section
                aria-labelledby="pro-plan"
                className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm"
            >
                <div className="flex items-center justify-between gap-3">
                    <h2 id="pro-plan" className="text-xl font-bold text-slate-900">
                        Pro
                    </h2>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                        Planned
                    </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                    More room for heavier study. Pricing isn&apos;t announced yet.
                </p>
                <FeatureList items={proFeatures} />
                <div className="mt-6">
                    <WaitlistButton joined={joined} />
                </div>
            </section>
        </div>
    );
}