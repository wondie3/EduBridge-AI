import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/auth", "/privacy", "/terms", "/api/cron"];

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet, headers) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                    supabaseResponse = NextResponse.next({ request });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options),
                    );
                    Object.entries(headers).forEach(([key, value]) =>
                        supabaseResponse.headers.set(key, value),
                    );
                },
            },
        },
    );

    // Do not run code between createServerClient and getClaims().
    const { data } = await supabase.auth.getClaims();
    const user = data?.claims;

    const { pathname } = request.nextUrl;
    const isPublic =
        pathname === "/" ||
        PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

    // When returning a different response, carry over the refreshed cookies and cache headers.
    const carryOver = (response: NextResponse) => {
        supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
        for (const header of ["cache-control", "expires", "pragma"]) {
            const value = supabaseResponse.headers.get(header);
            if (value) response.headers.set(header, value);
        }
        return response;
    };

    if (!user && !isPublic) {
        if (pathname.startsWith("/api/")) {
            return carryOver(
                NextResponse.json({ error: "Please sign in to use this feature." }, { status: 401 }),
            );
        }
        return carryOver(NextResponse.redirect(new URL("/login", request.url)));
    }

    if (user && pathname === "/login") {
        return carryOver(NextResponse.redirect(new URL("/dashboard", request.url)));
    }

    return supabaseResponse;
}