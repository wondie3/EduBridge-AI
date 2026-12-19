"use client";

import PageHeader from "@/components/PageHeader";
import { useT } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/en";

export default function TPageHeader({
    eyebrow,
    title,
    description,
}: {
    eyebrow: MessageKey;
    title: MessageKey;
    description: MessageKey;
}) {
    const { t } = useT();
    return <PageHeader eyebrow={t(eyebrow)} title={t(title)} description={t(description)} />;
}