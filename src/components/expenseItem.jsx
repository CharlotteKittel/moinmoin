"use client";

// Komponente für einzelne Ausgaben
export default function ExpenseItem({ a, personName, canDelete, onDelete }) {
    return (
        <div className="karte karte--ausgabe">
            <div className="betont">{personName} • {a.kategorie || "-" }</div>
            <div className="betont">{Number(a.betrag).toFixed(2)} €</div>
            <div className="text-klein">{a.beschreibung || "-"}</div>
            <div>
                {canDelete && (
                    <button
                        className="knopf"
                        onClick={() => onDelete(a.id)}
                        type="button"
                    >
                        Löschen
                    </button>
                )}
            </div>
        </div>
    );
}