"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_ENABLED = process.env.NEXT_PUBLIC_EMAIL_SIGNIN === "true";

type Mode = "signin" | "signup";
function GoogleLogo() {
    return (
        <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
            <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
        </svg>
    );
}

export default function SignInCard() {
    const searchParams = useSearchParams();
    const [mode, setMode] = useState<Mode>(
        searchParams.get("mode") === "signup" ? "signup" : "signin",
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(
        searchParams.get("error") ? "Sign-in didn't complete. Please try again." : "",
    );
    const [sentTo, setSentTo] = useState("");
    const [email, setEmail] = useState("");

    const isSignup = mode === "signup";

    function switchMode(next: Mode) {
        setMode(next);
        setError("");
    }

    async function handleGoogle() {
        setLoading(true);
        setError("");
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) {
            setError("Couldn't start sign-in. Please try again.");
            setLoading(false);
        }
        // On success the browser is redirected to Google.
    }

    async function handleSendEmail() {
        const address = email.trim();
        if (!EMAIL_PATTERN.test(address)) {
            setError("Please enter a valid email address.");
            return;
        }
        setLoading(true);
        setError("");
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithOtp({
            email: address,
            options: {
                shouldCreateUser: isSignup,
                emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
        });
        setLoading(false);

        if (error) {
            if (error.code === "email_address_not_authorized") {
                setError("Email sign-in isn't open to everyone yet. Please continue with Google.");
            } else if (error.code === "over_email_send_rate_limit" || error.status === 429) {
                setError("Too many email requests right now. Please wait a while, or continue with Google.");
            } else if (isSignup) {
                setError("Couldn't send the email. Please try again in a moment.");
            } else {
                setError(
                    "Couldn't send the email. If you're new here, choose Create account. Otherwise try again in a moment.",
                );
            }
            return;
        }
        setSentTo(address);
    }

    function handleBack() {
        setSentTo("");
        setError("");
    }



    const tabClass = (active: boolean) =>
        `flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-surface text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
        }`;

    return (
        <section className="w-full max-w-sm rounded-2xl border border-slate-200 bg-surface p-8 shadow-sm">
            <div className="rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 px-5 py-4 text-white">
                <p className="text-xl font-bold tracking-tight">EduBridge</p>
                <p className="text-sm text-white/85">Study smarter with AI</p>
            </div>

            {sentTo ? (
                <div className="mt-6" aria-live="polite">
                    <h1 className="text-xl font-semibold text-slate-900">Check your email</h1>
                    <p className="mt-2 rounded-xl bg-indigo-50 p-3 text-sm text-slate-700">
                        {isSignup ? (
                            <>
                                We sent a confirmation message to{" "}
                                <span className="font-semibold">{sentTo}</span>. Open the link in it to
                                activate your account.
                            </>
                        ) : (
                            <>
                                We sent a sign-in link to <span className="font-semibold">{sentTo}</span>.
                                Open the link in it to sign in.
                            </>
                        )}
                    </p>
                    <p className="mt-3 text-xs text-slate-500">
                        Please open the link in this same browser. Can&apos;t find the email? Check your
                        spam folder, or wait a minute and try again.
                    </p>
                    <button
                        onClick={handleBack}
                        className="mt-4 w-full text-sm font-medium text-indigo-700 hover:underline"
                    >
                        Use a different email
                    </button>
                </div>
            ) : (
                <>
                    <div
                        role="group"
                        aria-label="Account mode"
                        className="mt-6 flex gap-1 rounded-xl bg-slate-100 p-1"
                    >
                        <button
                            type="button"
                            aria-pressed={!isSignup}
                            onClick={() => switchMode("signin")}
                            className={tabClass(!isSignup)}
                        >
                            Sign in
                        </button>
                        <button
                            type="button"
                            aria-pressed={isSignup}
                            onClick={() => switchMode("signup")}
                            className={tabClass(isSignup)}
                        >
                            Create account
                        </button>
                    </div>

                    <h1 className="mt-5 text-xl font-semibold text-slate-900">
                        {isSignup ? "Create your account" : "Welcome back"}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        {isSignup
                            ? EMAIL_ENABLED
                                ? "We'll email you a confirmation link to activate your account."
                                : "It takes a few seconds and you can start studying right away."
                            : "Sign in to pick up where you left off."}
                    </p>

                    <button
                        onClick={handleGoogle}
                        disabled={loading}
                        className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-surface px-5 py-3 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <GoogleLogo />
                        {loading ? "Please wait…" : "Continue with Google"}
                    </button>
                    <p className="mt-2 text-center text-xs text-slate-500">
                        Google signs you in or creates your account automatically.
                    </p>
                    {EMAIL_ENABLED && (<>
                        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
                            <span className="h-px flex-1 bg-slate-200" />
                            or use your email
                            <span className="h-px flex-1 bg-slate-200" />
                        </div>

                        <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                            Email address
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleSendEmail();
                            }}
                            placeholder="you@example.com"
                            className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                        <button
                            onClick={handleSendEmail}
                            disabled={loading || !email.trim()}
                            className="mt-3 w-full rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading
                                ? "Sending…"
                                : isSignup
                                    ? "Create account with email"
                                    : "Email me a sign-in link"}
                        </button>
                    </>)}
                </>
            )}

            {error && (
                <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            <p className="mt-6 text-center text-xs text-slate-500">
                <Link href="/" className="font-medium text-indigo-700 hover:underline">
                    What is EduBridge?
                </Link>
            </p>
        </section>
    );
}