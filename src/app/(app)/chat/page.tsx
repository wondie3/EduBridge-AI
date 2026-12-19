import TPageHeader from "@/components/TPageHeader";
import ChatPanel from "@/components/ChatPanel";

export default function ChatPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <TPageHeader
                eyebrow="page.chat.eyebrow"
                title="page.chat.title"
                description="page.chat.desc"
            />
            <div className="mt-8">
                <ChatPanel />
            </div>
        </main>
    );
}