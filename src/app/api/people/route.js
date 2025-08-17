import { NextResponse } from "next/server";
import { createPerson, listPeople } from "../../../lib/db"; // relativ aus api/people/route.js

// Diese Datei definiert die API-Routen für Personen
export async function GET() {
    return NextResponse.json(listPeople());
}

// POST-Methode zum Erstellen einer neuen Person
export async function POST(req) {
    try {
        const body = await req.json();
        const created = createPerson({
            name: body?.name,
            telefon: body?.telefon,
            email: body?.email,
            password: body?.password,
        });
        return NextResponse.json(created, { status: 201 });
    } 
    catch (fehler) {
        return NextResponse.json(
            { fehler: fehler.message || "Ungültige Eingabe" },
            { status: fehler.status || 400 }
        );
    }
}
// TODO: export async function GET() { ... }
