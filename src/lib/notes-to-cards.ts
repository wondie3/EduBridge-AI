import {
    MAX_BACK,
    MAX_CARDS_PER_DECK,
    MAX_FRONT,
    MAX_TOPIC,
    clip,
    type NewCard,
} from "@/lib/flashcards-types";
import type { SmartNotes } from "@/lib/notes-types";

// Builds flashcards straight from finished notes, so no AI request is needed.
export function notesToCards(notes: SmartNotes): NewCard[] {
    const topic = clip(notes.title, MAX_TOPIC);
    const cards: NewCard[] = [];
    const seen = new Set<string>();

    const add = (front: string, back: string) => {
        const f = clip(front, MAX_FRONT);
        const b = clip(back, MAX_BACK);
        const key = f.toLowerCase();
        if (!f || !b || seen.has(key) || cards.length >= MAX_CARDS_PER_DECK) return;
        seen.add(key);
        cards.push({ front: f, back: b, topic });
    };

    for (const c of notes.keyConcepts) {
        if (c.term.trim() && c.explanation.trim()) {
            add(`What does "${c.term.trim()}" mean?`, c.explanation);
        }
    }
    for (const f of notes.formulas) {
        if (!f.formula.trim()) continue;
        add(
            f.name.trim() ? `What is the formula for ${f.name.trim()}?` : "Write this formula",
            f.meaning.trim() ? `${f.formula.trim()}\n${f.meaning.trim()}` : f.formula,
        );
    }
    for (const q of notes.reviewQuestions) add(q.question, q.answer);
    for (const c of notes.connections) {
        if (c.ideas.trim() && c.explanation.trim()) {
            add(`How are ${c.ideas.trim()} connected?`, c.explanation);
        }
    }

    return cards;
}