"use client";

import { useState, useEffect, useMemo } from "react";

export default function DashboardPage() {
    // Daten
    const [personen, setPersonen] = useState([]);
    const [ausgaben, setAusgaben] = useState([]);

    // UI-Status
    const [fehler, setFehler] = useState("");
    const [laden, setLaden] = useState(false);

    // Funktion zum Laden der Daten (Personen + Ausgaben)
    async function fetchDaten() {
        try {
            setLaden(true);
            const [antwortPersonen, antwortAusgaben] = await Promise.all([
                fetch("/api/people", { cache: "no-store" }),
                fetch("/api/expenses", { cache: "no-store" }),
            ]);
            const [dataPersonen, dataAusgaben] = await Promise.all([
            antwortPersonen.json(),
            antwortAusgaben.json(),
            ]);

            setPersonen(Array.isArray(dataPersonen) ? dataPersonen : []);
            setAusgaben(Array.isArray(dataAusgaben) ? dataAusgaben : []);
        } 

        catch (fehler) {
            console.error(fehler);
            setFehler("Fehler beim Laden der Daten.");
        } 
        finally {setLaden(false);}
    }

    useEffect(() => { fetchDaten(); }, []);

    // Summen je Person berechnen (Anzahl + Betrag)
    const summenMap = useMemo(() => {
        const map = new Map(); // personId -> { betrag, anzahl }
        for (const p of personen) map.set(p.id, { betrag: 0, anzahl: 0 });
        for (const a of ausgaben) {
            const reihe = map.get(a.personId) || { betrag: 0, anzahl: 0 };
            reihe.betrag += Number(a.betrag) || 0;
            reihe.anzahl += 1;
            map.set(a.personId, reihe);
        }
        return map;
    }, [personen, ausgaben]);

    // Gesamtsumme aller Ausgaben
    const gesamt = useMemo(
        () => ausgaben.reduce((sum, a) => sum + (Number(a.betrag) || 0), 0),
        [ausgaben]
    );

    return (
        <main className="container">
            <h1 className="titel abschnitt">Dashboard</h1>

            {fehler && <p className="ist-fehler abschnitt">{fehler}</p>}

            {/* KPIs */}
            <section className="kacheln abschnitt">
                <div className="kachel">
                    <div className="kpi-wert">{gesamt.toFixed(2)} €</div>
                    <div className="kpi-label">Gesamtausgaben</div>
                </div>
                <div className="kachel">
                    <div className="kpi-wert">{personen.length}</div>
                    <div className="kpi-label">Personen</div>
                </div>
                <div className="kachel">
                    <div className="kpi-wert">{ausgaben.length}</div>
                    <div className="kpi-label">Ausgaben</div>
                </div>
            </section>

            {/* Tabelle: Ausgaben nach Person */}
            <section className="abschnitt">
                <h2 className="untertitel">Ausgaben nach Person</h2>

                {laden ? (
                    <p className="hinweis">Lade Daten…</p>
                ) : personen.length === 0 ? (
                    <p className="hinweis">Keine Personen angelegt.</p>
                ) : (
                    <table className="tabelle">
                        <thead>
                            <tr className="tabelle__zeile">
                                <th className="tabelle__zelle tabelle__kopf">Name</th>
                                <th className="tabelle__zelle tabelle__kopf">Anzahl Ausgaben</th>
                                <th className="tabelle__zelle tabelle__kopf">Summe Ausgaben (€)</th>
                            </tr>
                        </thead>
                    <tbody>
                        {personen.map((person) => {
                            const reihe = summenMap.get(person.id) || { betrag: 0, anzahl: 0 };
                            return (
                                <tr key={person.id} className="tabelle__zeile">
                                    <td className="tabelle__zelle">{person.name}</td>
                                    <td className="tabelle__zelle">{reihe.anzahl}</td>
                                    <td className="tabelle__zelle">{reihe.betrag.toFixed(2)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </section>

        {/* TODO: Ausgleich berechnen und anzeigen */}
        {/* TODO: Nachhaltigkeits-KPIs / Spendentopf */}
    </main>
  );
}
