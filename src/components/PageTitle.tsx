"use client";

import { usePathname } from "next/navigation";
import { navItems } from "@/components/nav-items";

export default function PageTitle() {
    const pathname = usePathname();
    const item = navItems.find((i) => pathname.startsWith(i.href));

    return (
        <p className="truncate text-lg font-semibold text-slate-900">
            {item?.label ?? "EduBridge"}
        </p>
    );
}