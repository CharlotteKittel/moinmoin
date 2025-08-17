import { NextResponse } from "next/server";
import { createExpense, listExpenses } from "../../../lib/db";

//Definiert die API-Routen für Ausgaben
export async function GET() {
    return NextResponse.json(listExpenses());
}

// POST-Methode zum Erstellen einer neuen Ausgabe
export async function POST(req) {
    try {
        const body = await req.json();
        //Minimal: Validierung übernimmt vorerst createExpense
        const created = createExpense({
            personId: body?.personId,
            betrag: body?.betrag,
            kategorie: body?.kategorie,
            datum: body?.datum,
            beschreibung: body?.beschreibung,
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