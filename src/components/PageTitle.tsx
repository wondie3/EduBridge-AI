"use client";

import { usePathname } from "next/navigation";
import { navItems } from "@/components/nav-items";
import { useT } from "@/lib/i18n";

export default function PageTitle() {
    const pathname = usePathname();
    const { t } = useT();
    const item = navItems.find((i) => pathname.startsWith(i.href));

    return (
        <p className="truncate text-lg font-semibold text-slate-900">
            {item ? t(item.labelKey) : "EduBridge"}
        </p>
    );
}