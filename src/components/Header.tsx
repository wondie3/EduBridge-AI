import { Suspense } from "react";
import LanguageSwitch from "@/components/LanguageSwitch";
import UserMenu from "@/components/UserMenu";
import PageTitle from "@/components/PageTitle";
import ThemeToggle from "@/components/ThemeToggle";

export default function Header() {
    return (
        <header className="no-print sticky top-0 z-30 px-4 pt-3 sm:px-6">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 rounded-2xl border border-edge bg-surface/60 px-4 py-3 shadow-[0_8px_30px_rgba(79,70,229,0.10)] backdrop-blur-xl">
                <Suspense
                    fallback={<p className="text-lg font-semibold text-slate-900">EduBridge</p>}
                >
                    <PageTitle />
                </Suspense>
                <div className="flex items-center gap-2">
                    <LanguageSwitch />
                    <ThemeToggle />
                    <Suspense fallback={<div className="h-10 w-10 rounded-full bg-slate-200" />}>
                        <UserMenu />
                    </Suspense>
                </div>
            </div>
        </header>
    );
}