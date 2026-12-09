import type { SmartNotes } from "@/lib/notes-types";

const source = (value: string) => (value.trim() ? ` (${value.trim()})` : "");

export function notesToMarkdown(n: SmartNotes): string {
    const out: string[] = [`# ${n.title}`, "", n.summary, ""];

    if (n.examFocus.length > 0) {
        out.push("## What to revise first", "");
        for (const e of n.examFocus) out.push(`- **${e.topic}**${source(e.source)}: ${e.why}`);
        out.push("");
    }
    if (n.keyConcepts.length > 0) {
        out.push("## Key concepts", "");
        for (const c of n.keyConcepts) out.push(`- **${c.term}**${source(c.source)}: ${c.explanation}`);
        out.push("");
    }
    if (n.formulas.length > 0) {
        out.push("## Formulas", "");
        for (const f of n.formulas) {
            out.push(`- **${f.name}**${source(f.source)}: \`${f.formula}\` (${f.meaning})`);
        }
        out.push("");
    }
    if (n.connections.length > 0) {
        out.push("## How ideas connect", "");
        for (const c of n.connections) out.push(`- **${c.ideas}**: ${c.explanation}`);
        out.push("");
    }
    if (n.outline.length > 0) {
        out.push("## Outline", "");
        for (const o of n.outline) {
            out.push(`### ${o.heading}${source(o.source)}`, "");
            for (const p of o.points) out.push(`- ${p}`);
            out.push("");
        }
    }
    if (n.reviewQuestions.length > 0) {
        out.push("## Review questions", "");
        n.reviewQuestions.forEach((q, i) => {
            out.push(
                `${i + 1}. **${q.question}**`,
                `   - Answer: ${q.answer}`,
                `   - Covered in: ${q.sectionRef}`,
            );
        });
        out.push("");
    }

    out.push("---", "Made with EduBridge AI");
    return out.join("\n");
}

export function fileNameFor(title: string): string {
    const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);
    return `${slug || "notes"}.md`;
}

export function downloadTextFile(fileName: string, text: string) {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
// Removes empty items left over after editing.
export function cleanNotes(n: SmartNotes): SmartNotes {
    const t = (s: string) => s.trim();
    return {
        title: t(n.title).slice(0, 200) || "Untitled notes",
        summary: t(n.summary),
        outline: n.outline
            .map((o) => ({ ...o, heading: t(o.heading), points: o.points.map(t).filter(Boolean) }))
            .filter((o) => o.heading || o.points.length > 0),
        keyConcepts: n.keyConcepts
            .map((c) => ({ ...c, term: t(c.term), explanation: t(c.explanation) }))
            .filter((c) => c.term),
        formulas: n.formulas
            .map((f) => ({ ...f, name: t(f.name), formula: t(f.formula), meaning: t(f.meaning) }))
            .filter((f) => f.name || f.formula),
        connections: n.connections
            .map((c) => ({ ...c, ideas: t(c.ideas), explanation: t(c.explanation) }))
            .filter((c) => c.ideas),
        examFocus: n.examFocus
            .map((e) => ({ ...e, topic: t(e.topic), why: t(e.why) }))
            .filter((e) => e.topic),
        reviewQuestions: n.reviewQuestions
            .map((q) => ({ ...q, question: t(q.question), answer: t(q.answer) }))
            .filter((q) => q.question),
    };
}