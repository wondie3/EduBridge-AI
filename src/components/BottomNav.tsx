"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { moreItems, tabItems } from "@/components/nav-items";
import { useT } from "@/lib/i18n";

const tabClass = (active: boolean) =>
    `flex w-full flex-col items-center gap-1 rounded-xl px-1 py-2 text-[11px] font-medium transition-colors ${active ? "text-indigo-700" : "text-slate-500 hover:text-slate-800"
    }`;

const pillClass = (active: boolean) =>
    `flex h-8 w-14 items-center justify-center rounded-full transition-colors ${active ? "bg-indigo-100" : ""
    }`;

export default function BottomNav() {
    const pathname = usePathname();
    const { t } = useT();
    const [open, setOpen] = useState(false);

    // Close the sheet with the Escape key.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const moreActive = moreItems.some((i) => pathname.startsWith(i.href));

    return (
        <>
            <nav
                aria-label={t("nav.main")}
                className="no-print fixed inset-x-3 bottom-3 z-40 rounded-3xl border border-edge bg-surface/70 shadow-[0_8px_30px_rgba(79,70,229,0.18)] backdrop-blur-xl md:hidden"
            >
                <ul className="mx-auto flex max-w-md items-stretch justify-between px-2">
                    {tabItems.map(({ href, shortKey, icon: Icon }) => {
                        const active = pathname.startsWith(href);
                        return (
                            <li key={href} className="flex-1">
                                <Link
                                    href={href}
                                    aria-current={active ? "page" : undefined}
                                    className={tabClass(active)}
                                >
                                    <span className={pillClass(active)}>
                                        <Icon className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                    {t(shortKey)}
                                </Link>
                            </li>
                        );
                    })}
                    <li className="flex-1">
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            aria-haspopup="dialog"
                            aria-expanded={open}
                            className={tabClass(moreActive)}
                        >
                            <span className={pillClass(moreActive)}>
                                <Menu className="h-5 w-5" aria-hidden="true" />
                            </span>
                            {t("nav.more")}
                        </button>
                    </li>
                </ul>
            </nav>

            {open && (
                <div
                    className="fixed inset-0 z-50 md:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label={t("nav.more")}
                >
                    <button
                        type="button"
                        aria-label={t("nav.closeMenu")}
                        onClick={() => setOpen(false)}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-3xl border border-edge bg-surface/90 p-4 shadow-2xl backdrop-blur-xl">
                        <div className="flex items-center justify-between px-1 pb-2">
                            <p className="text-sm font-semibold text-slate-900">{t("nav.more")}</p>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label={t("nav.closeMenu")}
                                autoFocus
                                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                        <ul className="grid gap-1">
                            {moreItems.map(({ href, labelKey, icon: Icon }) => {
                                const active = pathname.startsWith(href);
                                return (
                                    <li key={href}>
                                        <Link
                                            href={href}
                                            onClick={() => setOpen(false)}
                                            aria-current={active ? "page" : undefined}
                                            className={`flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition-colors ${active
                                                    ? "bg-indigo-100 text-indigo-700"
                                                    : "text-slate-700 hover:bg-slate-100"
                                                }`}
                                        >
                                            <Icon className="h-5 w-5" aria-hidden="true" />
                                            {t(labelKey)}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            )}
        </>
    );
}