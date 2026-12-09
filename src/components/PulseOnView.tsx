"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Marks its content once it has scrolled into view. On phones, the stylesheet then plays a
// one-time bounce and glow on the card inside (see globals.css).
export default function PulseOnView({
    children,
    className = "",
}: {
    children: ReactNode;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element || seen || typeof IntersectionObserver === "undefined") return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setSeen(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.4 },
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [seen]);

    return (
        <div ref={ref} data-pulse={seen ? "in" : "out"} className={className}>
            {children}
        </div>
    );
}