import PageHeader from "@/components/PageHeader";
import SettingsPanel from "@/components/SettingsPanel";

export default function SettingsPage() {
    return (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            <PageHeader
                eyebrow="Settings"
                title="Settings"
                description="Personalise how EduBridge looks and behaves, and manage your data."
            />
            <div className="mt-8">
                <SettingsPanel />
            </div>
        </main>
    );
}