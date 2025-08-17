import { NextResponse } from "next/server";
import { listPeople, getPerson } from "../../../../lib/db";
import { verifyPassword } from "../../../../lib/auth";

// Definiert die Login-Route
export async function POST(req) {
    const body = await req.json().catch(() => ({}));
    const { id, email, name, password } = body || {};

    let person = null;
    if (id != null) {
        person = getPerson(Number(id));
    } else if (email) {
        const e = String(email).trim().toLowerCase();
        person = listPeople().find((p) => p.email.toLowerCase() === e);
    } else if (name) {
        person = listPeople().find(p => String(p.name) === String(name));
    }

    if (!person || !person.passwordHash) {
        return NextResponse.json(
            { fehler: "Person nicht gefunden oder kein Passwort gesetzt" },
            { status: 401 }
        );
    }
    if (!verifyPassword(password, person.passwordHash)) {
        return NextResponse.json(
            { fehler: "Falsches Passwort" },
            { status: 401 }
        );
    }

        const antwort = NextResponse.json({ id: person.id, name: person.name });
        antwort.cookies.set("ele_user_id", String(person.id), {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
        });
        return antwort;
    }