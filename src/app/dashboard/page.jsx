"use client";

import { useState, useEffect, useMemo } from "react";

const euro = (betrag) => (Number(betrag) || 0).toFixed(2);

export default function DashboardPage() {
    // Daten
    const [personen, setPersonen] = useState([]);
    const [ausgaben, setAusgaben] = useState([]);

    // UI-Status
    const [fehler, setFehler] = useState("");
    const [laden, setLaden] = useState(false);

    // Funktion zum Laden der Daten (Personen + Ausgaben)
    async function fetchAll() {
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

    useEffect(() => { fetchAll(); }, []);

    const summenMemo = useMemo(() => {
        const summenMap = new Map();
        for (const person of personen) {summenMap.set(person.id, { betrag: 0, anzahl: 0 });}
        for (const ausgabe of ausgaben) {
            const reihe = summenMap.get(ausgabe.personId) || { betrag: 0, anzahl: 0 };
            reihe.betrag += Number(ausgabe.betrag);
            reihe.anzahl += 1;
            summenMap.set(ausgabe.personId, reihe);
        } 

        return summenMap;
    }, [personen, ausgaben]);

    const gesamt = useMemo(
        ()=> ausgaben.reduce((sum, a) => sum + (Number(a.betrag) || 0), 0),
        [ausgaben]
    );

    const anteilProPerson = personen.length ? gesamt / personen.length : 0;

    return (
        <main className="container">
            <h1 className="titel abschnitt">Dashboard</h1>

            {fehler && <p className="ist-fehler abschnitt">{fehler}</p>}

            {/* KPIs */}
            <section className="kacheln abschnitt">
                <div className="kachel">
                    <div className="kpi-wert">{euro(gesamt)} €</div>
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
                                    <td className="tabelle__zelle">{euro(reihe.betrag)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </section>

        {/* Ausgleich /Saldo */}
        <section className="abschnitt">
            <h2 className="untertitel">Ausgleich / Saldo</h2>
            {personen.length === 0 ? (
                <p className="hinweis">Keine Personen angelegt.</p>
            ) : gesamt === 0 ? (
                <p className="hinweis">Noch keine Ausgaben erfasst.</p>
            ) : (
                <table className="tabelle">
                    <thead>
                        <tr className="tabelle__zeile">
                            <th className="tabelle__zelle tabelle__kopf">Name</th>
                            <th className="tabelle__zelle tabelle__kopf tabelle__zelle--rechts">Bezahlt (€)</th>
                            <th className="tabelle__zelle tabelle__kopf tabelle__zelle--rechts">Fairer Anteil (€)</th>
                            <th className="tabelle__zelle tabelle__kopf tabelle__zelle--rechts">Saldo (€)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {personen.map((person) => {
                            const reihe = summenMap.get(person.id) || { betrag: 0, anzahl: 0 };
                            const saldo = reihe.betrag - anteilProPerson; // >0: bekommt; <0: zahlt
                            const saldoKlasse = saldo > 0 ? "betrag-plus" : saldo < 0 ? "betrag-minus" : "text-klein";
                            return (
                                <tr key={person.id} className="tabelle__zeile">
                                    <td className="tabelle__zelle">{person.name}</td>
                                    <td className="tabelle__zelle tabelle__zelle--rechts">{euro(reihe.betrag)}</td>
                                    <td className="tabelle__zelle tabelle__zelle--rechts">{euro(anteilProPerson)}</td>
                                    <td className={`tabelle__zelle tabelle__zelle--rechts ${saldoKlasse}`}>{euro(saldo)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}        
            {/* TODO: Nachhaltigkeits-KPIs / Spendentopf */}
        </section>
    </main>
  );
}
