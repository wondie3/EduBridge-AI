import PageHeader from "@/components/PageHeader";
import ChatPanel from "@/components/ChatPanel";

export default function ChatPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <PageHeader
                eyebrow="AI Chat"
                title="Ask anything about your studies"
                description="Chat about any school or study topic, with no files needed. To ask about your own notes or documents, use the AI Tutor."
            />
            <div className="mt-8">
                <ChatPanel />
            </div>
        </main>
    );
}