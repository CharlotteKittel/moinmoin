import { NextResponse } from "next/server";
import { getExpense, updateExpense, deleteExpense } from "../../../lib/db";

// Definiert die API-Routen für Ausgaben mit einer ID
export async function GET(_req, { params }) {
    const id = Number(params.id);
    if (!Number.isFinite(id)) {
        return NextResponse.json(
            { fehler: "Ungültige ID" },
            { status: 400 }
        );
    }
    const ausgabe = getExpense(id);
    if (!ausgabe) {
        return NextResponse.json(
            { fehler: "Ausgabe nicht gefunden" },
            { status: 404 }
        );
    }
    return NextResponse.json(ausgabe);
}

// PUT-Methode zum Aktualisieren einer Ausgabe
export async function PUT(req, { params }) {
    const id = Number(params.id);
    if (!Number.isFinite(id)) {
        return NextResponse.json(
            { fehler: "Ungültige ID" },
            { status: 400 }
        );
    }
    try {
        const body = await req.json();
        const updated = updateExpense(id, body);
        if (!updated) {
            return NextResponse.json(
                { fehler: "Ausgabe nicht gefunden" },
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

// DELETE-Methode zum Löschen einer Ausgabe
export async function DELETE(_req, { params }) {
    const id = Number(params.id);
    if (!Number.isFinite(id)) {
        return NextResponse.json(
            { fehler: "Ungültige ID" },
            { status: 400 }
        );
    }
    const deleted = deleteExpense(id);
    if (!deleted) {
        return NextResponse.json(
            { fehler: "Ausgabe nicht gefunden" },
            { status: 404 }
        );
    }
    return new NextResponse(null, { status: 204 });
}
