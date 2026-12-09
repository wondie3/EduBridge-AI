"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";

type Props = {
    onFocus: (value: string) => void;
    onSubject: (value: string) => void;
};

function Reader({ onFocus, onSubject }: Props) {
    const params = useSearchParams();
    const focus = params.get("focus");
    const subject = params.get("subject");

    useEffect(() => {
        if (focus) onFocus(focus.slice(0, 200));
    }, [focus, onFocus]);

    useEffect(() => {
        if (subject) onSubject(subject.slice(0, 60));
    }, [subject, onSubject]);

    return null;
}

export default function FocusFromUrl(props: Props) {
    return (
        <Suspense fallback={null}>
            <Reader {...props} />
        </Suspense>
    );
}