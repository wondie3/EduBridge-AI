"use client";

import { useEffect, useState } from "react";

export default function SlowHint({
    active,
    afterMs = 10000,
}: {
    active: boolean;
    afterMs?: number;
}) {
    const [slow, setSlow] = useState(false);

    useEffect(() => {
        if (!active) return;
        const timer = window.setTimeout(() => setSlow(true), afterMs);
        return () => {
            window.clearTimeout(timer);
            setSlow(false);
        };
    }, [active, afterMs]);

    if (!active || !slow) return null;
    return (
        <p role="status" className="mt-3 text-sm text-slate-600">
            Still working… long files can take up to a minute.
        </p>
    );
}