import TPageHeader from "@/components/TPageHeader";
import DeckList from "@/components/DeckList";
import FlashcardGenerator from "@/components/FlashcardGenerator";

export default function FlashcardsPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <TPageHeader
                eyebrow="page.flashcards.eyebrow"
                title="page.flashcards.title"
                description="page.flashcards.desc"
            />
            <div className="mt-8 space-y-10">
                <DeckList />
                <FlashcardGenerator />
            </div>
        </main>
    );
}