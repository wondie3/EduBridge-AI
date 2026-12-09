import type { LibraryDoc } from "@/lib/files";
import type { Recommendation } from "@/lib/study-next";

// The quiz link for a weak topic. If you have a file for the same subject, it opens with it loaded.
export function practiceHref(rec: Recommendation, docs: LibraryDoc[]): string {
    const key = rec.subject?.toLowerCase();
    const doc = key ? docs.find((d) => d.subject?.toLowerCase() === key) : undefined;
    return (
        `/quiz?focus=${encodeURIComponent(rec.label)}` +
        (rec.subject ? `&subject=${encodeURIComponent(rec.subject)}` : "") +
        (doc ? `&doc=${doc.id}` : "")
    );
}