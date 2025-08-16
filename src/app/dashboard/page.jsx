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

    const euro = (n) => `${(Number(n) || 0).toFixed(2)} €`;

    // Summe aller Ausgaben
    const gesamt = useMemo(() => {
        const liste = Array.isArray(ausgaben) ? ausgaben : [];
        return liste.reduce((sum, a) => sum + (Number(a?.betrag) || 0), 0);
    }, [ausgaben]);

    // Anzahl Personen
    const personenAnzahl = useMemo(() => {
        return Array.isArray(personen) ? personen.length : 0;
    }, [personen]);

    // Summen je Person
    const summenMap = useMemo(() => {
        const map = new Map();
        const ppl = Array.isArray(personen) ? personen : [];
        const exps = Array.isArray(ausgaben) ? ausgaben : [];

        for (const p of ppl) map.set(p.id, { betrag: 0, anzahl: 0 });

        for (const a of exps) {
            const key = a?.personId;
            if (typeof key !== "number") continue;
            const reihe = map.get(key) || { betrag: 0, anzahl: 0 };
            reihe.betrag += Number(a?.betrag) || 0;
            reihe.anzahl += 1;
            map.set(key, reihe);
        }
        return map;
    }, [personen, ausgaben]);

    // Fairer Anteil pro Person
    const anteilProPerson = useMemo(() => {
        if (!isFinite(gesamt) || personenAnzahl <= 0) return 0;
        return gesamt / personenAnzahl;
    }, [gesamt, personenAnzahl]);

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
