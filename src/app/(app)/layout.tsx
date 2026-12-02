import type { ReactNode } from "react";
import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";

export default function AppLayout({ children }: { children: ReactNode }) {
    return (
        <div className="relative isolate min-h-screen bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50 md:grid md:grid-cols-[15rem_minmax(0,1fr)] print-block">
            {/* Soft color glows so the glass panels have something to blur */}
            <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden dark:opacity-40">
                <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-indigo-300/40 blur-3xl" />
                <div className="absolute -right-20 top-1/3 h-[26rem] w-[26rem] rounded-full bg-violet-300/30 blur-3xl" />
                <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-sky-300/30 blur-3xl" />
            </div>

            <Suspense fallback={<aside className="hidden md:block" />}>
                <Sidebar />
            </Suspense>

            <div className="flex min-w-0 flex-col">
                <Header />
                <div className="flex flex-1 flex-col pb-24 md:pb-10">{children}</div>
            </div>

            <Suspense fallback={null}>
                <BottomNav />
            </Suspense>
        </div>
    );
}