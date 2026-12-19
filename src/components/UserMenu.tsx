import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";
import T from "@/components/T";

export default async function UserMenu() {
    await connection();

    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = (data?.claims ?? null) as Record<string, unknown> | null;

    const email = typeof claims?.email === "string" ? claims.email : "";
    const meta = (claims?.user_metadata ?? {}) as { full_name?: unknown; name?: unknown };
    const name =
        (typeof meta.full_name === "string" && meta.full_name) ||
        (typeof meta.name === "string" && meta.name) ||
        email ||
        "Student";
    const initial = name.trim().charAt(0).toUpperCase() || "S";

    return (
        <div className="flex items-center gap-2 sm:gap-3">
            <Link
                href="/profile"
                className="flex items-center gap-3 rounded-xl px-2 py-1 transition-colors hover:bg-slate-100"
            >
                <span className="sr-only">
                    <T k="user.profile" />
                </span>
                <div className="hidden text-right sm:block">
                    <p className="text-sm font-medium text-slate-900">{name}</p>
                    {email && name !== email && <p className="text-xs text-slate-500">{email}</p>}
                </div>
                <div
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700"
                    aria-hidden="true"
                >
                    {initial}
                </div>
            </Link>
            <SignOutButton />
        </div>
    );
}