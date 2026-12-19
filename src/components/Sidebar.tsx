"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { accountItems, studyItems, type NavItem } from "@/components/nav-items";
import { useT } from "@/lib/i18n";

function Group({
    title,
    items,
    pathname,
}: {
    title: string;
    items: NavItem[];
    pathname: string;
}) {
    const { t } = useT();

    return (
        <div>
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {title}
            </p>
            <div className="flex flex-col gap-1">
                {items.map(({ href, labelKey, icon: Icon }) => {
                    const active = pathname.startsWith(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors ${active
                                    ? "bg-surface/85 text-indigo-700 shadow-sm ring-1 ring-edge"
                                    : "text-slate-600 hover:bg-surface/60 hover:text-slate-900"
                                }`}
                        >
                            <span
                                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${active
                                        ? "bg-indigo-100 text-indigo-700"
                                        : "bg-surface/60 text-slate-500 group-hover:text-indigo-700"
                                    }`}
                            >
                                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                            </span>
                            {t(labelKey)}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}

export default function Sidebar() {
    const pathname = usePathname();
    const { t } = useT();

    return (
        <aside className="hidden md:block">
            <div className="sticky top-0 h-screen p-3">
                <div className="flex h-full flex-col rounded-3xl border border-edge bg-surface/55 shadow-[0_8px_32px_rgba(79,70,229,0.12)] backdrop-blur-xl">
                    <Link href="/dashboard" className="flex items-center gap-3 px-5 pb-4 pt-6">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-md shadow-indigo-200">
                            <GraduationCap className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="leading-tight">
                            <span className="block text-base font-bold tracking-tight text-slate-900">
                                EduBridge
                            </span>
                            <span className="block text-xs text-slate-500">{t("app.tagline")}</span>
                        </span>
                    </Link>

                    <nav aria-label={t("nav.main")} className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-2">
                        <Group title={t("sidebar.study")} items={studyItems} pathname={pathname} />
                        <Group title={t("sidebar.account")} items={accountItems} pathname={pathname} />
                    </nav>

                    <div className="m-3 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white">
                        <p className="text-sm font-semibold">{t("sidebar.helpTitle")}</p>
                        <p className="mt-1 text-xs text-white/85">{t("sidebar.helpBody")}</p>
                        <Link
                            href="/tutor"
                            className="mt-3 inline-block rounded-full bg-surface px-4 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
                        >
                            {t("common.askTutor")}
                        </Link>
                    </div>
                </div>
            </div>
        </aside>
    );
}