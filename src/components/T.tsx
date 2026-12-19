"use client";

import { useT, type Vars } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/en";

export default function T({ k, vars }: { k: MessageKey; vars?: Vars }) {
    const { t } = useT();
    return <>{t(k, vars)}</>;
}