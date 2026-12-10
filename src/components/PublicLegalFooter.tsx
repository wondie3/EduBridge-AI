"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function PublicLegalFooter() {
    const pathname = usePathname();
    if (pathname !== "/" && pathname !== "/login") return null;

    return (
        <footer
            className={
                pathname === "/login"
                    ? "fixed inset-x-0 bottom-3 z-10 text-center text-xs text-slate-500"
                    : "px-6 py-8 text-center text-xs text-slate-500"
            }
        >
            <Link href="/privacy" className="hover:text-slate-900 hover:underline">
                Privacy Policy
            </Link>
            <span aria-hidden="true"> · </span>
            <Link href="/terms" className="hover:text-slate-900 hover:underline">
                Terms of Use
            </Link>
        </footer>
    );
}