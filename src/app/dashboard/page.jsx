import { listPeople, listExpenses } from "../../lib/db";

const euro = (betrag) => (Number(betrag) || 0).toFixed(2);

// --Dashboard-Seite--
export default  async function DashboardPage() {
    
    const personen = listPeople();
    const ausgaben = listExpenses();
    
    const summenMap = new Map();
    for (const p of personen) summenMap.set(p.id, { betrag: 0, anzahl: 0 });
    for (const e of ausgaben) {
        const reihe = summenMap.get(e.personId) || { betrag: 0, anzahl: 0 };
        reihe.betrag += e.betrag;
        reihe.anzahl++;
        summenMap.set(e.personId, reihe);
    }

    const gesamt = ausgaben.reduce((sum, e) => sum + (Number(e.betrag) || 0), 0);
    const anteilProPerson = personen.length ? gesamt / personen.length : 0;

    return (
        <main className="container">
            <h1 className="titel abschnitt">Dashboard</h1>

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
                <h2 className="titel">Ausgaben nach Person</h2>
                {personen.length === 0 ? (
                    <p className="hinweis">Keine Personen gefunden. Bitte registriere zuerst Personen.</p>
                ) : (
                    <table className="tabelle">
                        <thead>
                            <tr className="tabelle__zeile">
                                <th className="tabelle__zelle tabelle__kopf">Name</th>
                                <th className="tabelle__zelle tabelle__kopf">Gesamtbetrag</th>
                                <th className="tabelle__zelle tabelle__kopf">Anzahl Ausgaben</th>
                                <th className="tabelle__zelle tabelle__kopf">Saldo</th>
                            </tr>
                        </thead>
                        <tbody>
                            {personen.map((p) => {
                                const summe = summenMap.get(p.id) || { betrag: 0, anzahl: 0 };
                                const saldo = summe.betrag - anteilProPerson;
                                const saldoKlasse = saldo > 0 ? "ist-positiv" : saldo < 0 ? "ist-negativ" : "";
                                return (
                                    <tr key={p.id} className="tabelle__zeile">
                                        <td className="tabelle__zelle">{p.name}</td>
                                        <td className="tabelle__zelle">{euro(summe.betrag)} €</td>
                                        <td className="tabelle__zelle">{summe.anzahl}</td>
                                        <td className={`tabelle__zelle ${saldoKlasse}`}>{euro(saldo)} €</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </section>
        </main>
    );
}