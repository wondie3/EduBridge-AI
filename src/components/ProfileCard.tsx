import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ProfileNameForm from "@/components/ProfileNameForm";

const text = (v: unknown) => (typeof v === "string" ? v : "");

const PROVIDER_LABELS: Record<string, string> = {
    google: "Google",
    email: "Email link",
};

function formatDate(iso: string | undefined) {
    if (!iso) return "–";
    return new Date(iso).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    });
}

export default async function ProfileCard() {
    await connection();

    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    const user = data.user;

    if (!user) {
        return (
            <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
                We couldn&apos;t load your account. Please sign out and sign in again.
            </p>
        );
    }

    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const app = (user.app_metadata ?? {}) as Record<string, unknown>;
    const name = text(meta.full_name) || text(meta.name);
    const avatar = text(meta.avatar_url) || text(meta.picture);
    const provider = text(app.provider);
    const email = user.email ?? "";
    const initial = (name || email || "S").trim().charAt(0).toUpperCase();

    const details = [
        { label: "Sign-in method", value: PROVIDER_LABELS[provider] ?? (provider || "–") },
        { label: "Member since", value: formatDate(user.created_at) },
        { label: "Last sign-in", value: formatDate(user.last_sign_in_at) },
    ];

    return (
        <section
            aria-labelledby="account-heading"
            className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm"
        >
            <h2 id="account-heading" className="sr-only">
                Account
            </h2>

            <div className="flex items-center gap-4">
                {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={avatar}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-20 w-20 rounded-full object-cover"
                    />
                ) : (
                    <div
                        aria-hidden="true"
                        className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-bold text-indigo-700"
                    >
                        {initial}
                    </div>
                )}
                <div className="min-w-0">
                    <p className="truncate text-xl font-semibold text-slate-900">{name || "Student"}</p>
                    <p className="truncate text-sm text-slate-600">{email}</p>
                </div>
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
                {details.map((d) => (
                    <div key={d.label} className="rounded-xl bg-slate-50 p-4">
                        <dt className="text-xs font-medium text-slate-500">{d.label}</dt>
                        <dd className="mt-1 text-sm font-semibold text-slate-900">{d.value}</dd>
                    </div>
                ))}
            </dl>

            <div className="mt-6 border-t border-slate-200 pt-6">
                <ProfileNameForm initialName={name} />
            </div>
        </section>
    );
}