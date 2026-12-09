import PageHeader from "@/components/PageHeader";
import DeckList from "@/components/DeckList";
import FlashcardGenerator from "@/components/FlashcardGenerator";

export default function FlashcardsPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <PageHeader
                eyebrow="Flashcards"
                title="Remember what you study"
                description="Turn your material into flashcards. Cards you find hard come back sooner, and ones you know come back later."
            />
            <div className="mt-8 space-y-10">
                <DeckList />
                <FlashcardGenerator />
            </div>
        </main>
    );
}