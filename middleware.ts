import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = new Set([
    "/",                 
    "/register",         
    "/api/auth/login",
    "/api/auth/logout",
]);

export function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    if (pathname.startsWith("/_next") || pathname.startsWith("/favicon")) {
        return NextResponse.next();
    }

    if (PUBLIC_PATHS.has(pathname)) return NextResponse.next();

    if (pathname === "/api/people" && req.method === "POST") {
        return NextResponse.next();
    }

    const userId = req.cookies.get("ele_user_id")?.value;
    if (!userId) {
        const url = req.nextUrl.clone();
        url.pathname = "/";
        url.searchParams.set("next", pathname); // optional: nach Login zurück
        return NextResponse.redirect(url);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/((?!_next|.*\\.(?:png|jpg|ico|svg)).*)"],
};
