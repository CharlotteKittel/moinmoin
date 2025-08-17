import { NextResponse } from "next/server";

export async function POST() {
    const antwort = NextResponse.json({ ok: true });
    antwort.cookies.set("ele_user_id", "", { path: "/", maxAge: 0 });
    return antwort;
}