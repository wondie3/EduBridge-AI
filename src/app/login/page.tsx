import { Suspense } from "react";
import SignInCard from "@/components/SignInCard";

export default function LoginPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-slate-50 to-blue-50 px-6">
            <Suspense fallback={null}>
                <SignInCard />
            </Suspense>
        </main>
    );
}