import { NextResponse } from "next/server"; 
import { getPerson, updatePerson, deletePerson} from "../../../../lib/db"; // relativ aus api/people/[id]/route.js

// GET-Methode zum Abrufen einer Person nach ID
export async function GET(_req, { params }) {
    const id = Number(params.id);
    const person = getPerson(id);
    if (!person) return NextResponse.json(
        { fehler: "Person nicht gefunden"},
        { status: 404 }
    );
    return NextResponse.json(person);
}

// PUT-Methode zum Aktualisieren einer Person
export async function PUT(req, { params }) {
    const id = Number(params.id);
    try {
        const body = await req.json();
        const updated = updatePerson(id, body);
        if (!updated) {
            return NextResponse.json(
                { fehler: "Person nicht gefunden" },
                { status: 404 }
            );
        }
        return NextResponse.json(updated);
    } 
    catch (fehler) {
        return NextResponse.json(
            { fehler: fehler.message || "Ungültige Eingabe" },
            { status: fehler.status || 400 }
        );
    }
}

// DELETE-Methode zum Löschen einer Person
export async function DELETE(_req, { params }) {
    const id = Number(params.id);
    const deleted = deletePerson(id);
    if (!deleted) {
        return NextResponse.json(
            { fehler: "Person nicht gefunden" },
            { status: 404 }
        );
    }
    return new NextResponse(null, { status: 204 });
}