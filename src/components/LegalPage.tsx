import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME, LAST_UPDATED } from "@/lib/legal";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
    return (
        <main className="mx-auto w-full max-w-3xl px-6 py-10">
            <Link href="/" className="text-sm font-medium text-indigo-700 hover:underline">
                ← {APP_NAME}
            </Link>
            <h1 className="mt-6 text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
            <p className="mt-2 text-sm text-slate-500">Last updated: {LAST_UPDATED}</p>
            <div className="mt-8 space-y-8">{children}</div>
        </main>
    );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            <div className="mt-2 space-y-3 text-sm leading-6 text-slate-700">{children}</div>
        </section>
    );
}