"use client";

import { useState, useEffect, useMemo } from "react";
import expenseItem from "../../components/expenseItem";

export default function ExpensesPage() {
    //Daten
    const [personen, setPersonen] = useState([]);
    const [ausgaben, setAusgaben] = useState([]);

    //UI-Status
    const [fehler, setFehler] = useState("");
    const [laden, setLaden] = useState(false);

    //Formularfelder
    const [personId, setPersonId] = useState("");
    const [betrag, setBetrag] = useState("");
    const [kategorie, setKategorie] = useState("");
    const [datum, setDatum] = useState("");
    const [beschreibung, setBeschreibung] = useState("");
    const [userId, setUserId] = useState("");

    //Filter
    const [filterPerson, setFilterPerson] = useState("");
    const [filterKategorie, setFilterKategorie] = useState("")

    // --- Laden ---
    async function fetchPeople() {
        const r = await fetch ("/api/people", {cache: "no-store"});
        const d = await r.json();
        setPersonen(Array.isArray(d) ? d : []);
    }
    
    // Lade Ausgaben
    async function fetchExpenses() {
        const r = await fetch("/api/expenses", {cache: "no-store"});
        const d = await r.json();
        setAusgaben(Array.isArray(d) ? d : []);
    }

    useEffect(() => {
        try {
            const saved = localStorage.getItem("ele_user_id");
            if (saved) {
                setUserId(saved);
                setPersonId(saved);
            }
        } 
        catch {}
        fetchPeople();
        fetchExpenses();
    }, []);

    // ---Speichern ---
    async function handleSubmit(e) {
        e.preventDefault();
        setFehler("");

        if(!personId) {
            setFehler("Bitte eine Person auswählen.");
            return;
        }
        if(!betrag || Number(betrag) <= 0) {
            setFehler("Betrag muss größer als 0 sein.");
            return;
        }
        // TODO: per Locale ggf Komma in Punkt umwandeln

        const payload = {
            personId: Number(userId || personId),
            betrag: Number(betrag),
            kategorie,
            datum: datum || undefined,
            beschreibung,
        };

        try {
            setLaden(true);
            const antwort = await fetch("/api/expenses", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(payload),
            });
            if (!antwort.ok) {
                const fehler = await antwort.json();
                throw new Error(fehler?.fehler || "Fehler beim Speichern der Ausgabe");
            }

            //Formular zurücksetzen
            setPersonId("");
            setBetrag("");
            setKategorie("");
            setDatum("");
            setBeschreibung("");
            await fetchExpenses();
        }
        catch (fehler) {setFehler(fehler.message);}
        finally {setLaden(false);}
    }

    // --- Löschen ---
    async function handleDelete(id) {
        if (!confirm("Möchten Sie diese Ausgabe wirklich löschen?")) return;
        try {
            setLaden(true);
            const antwort = await fetch(`/api/expenses/${id}`, {method: "DELETE",});
            if (antwort.ok) {
                await fetchExpenses();
                return;
            }
            const fehler = await antwort.json().catch(() => ({}));
            throw new Error(fehler?.fehler || "Fehler beim Löschen der Ausgabe");
        }
        catch (fehler) {setFehler(fehler.message);}
        finally {setLaden(false);}
    }

    // Ausgaben gefiltert nach Person & Kategorie
    const gefilterteAusgaben = useMemo(() => {
        let liste = Array.isArray(ausgaben) ? ausgaben : [];
        if (filterPerson) {
            const pid = Number(filterPerson);
            liste = liste.filter(a => Number(a.personId) === pid);
        }
        if (filterKategorie.trim()) {
            const q = filterKategorie.toLowerCase();
            liste = liste.filter(a => String(a.kategorie || "").toLowerCase().includes(q));
        }
        return liste;
    }, [ausgaben, filterPerson, filterKategorie]);

    const personenName = (id) => {
        const pid = Number(id);
        const p = personen.find((x) => Number(x.id) === pid);
        return p ? p.name : `#${id}`;
    };


    return (
        <main className="container">
            <h1 className="titel">Ausgaben</h1>

            {userId && (
                <p className="hinweis abschnitt">
                    Angemeldet als: {personen.find(p => Number(p.id) === Number(userId))?.name || "-"}
                </p>
            )}

            {/*Hinweis, falls keine Personen oder Ausgaben vorhanden sind*/}
            {personen.length === 0 && (
                <p className="hinweis abschnitt">
                    Es sind keine Personen vorhanden. Bitte zuerst Personen anlegen.
                </p>
            )}

            {/*Formular */}
            <form onSubmit={handleSubmit} className="formular abschnitt">
                <div className="formular__feld">
                    <label className="label">Person</label>
                    {userId ? (
                        <input
                            className="eingabe"
                            value={personen.find(p => Number(p.id) === Number(userId))?.name || ""}
                            readOnly
                        />
                    ) : (
                        <select
                            className="eingabe"
                            value={personId}
                            onChange={(e) => setPersonId(e.target.value)}
                            disabled={personen.length === 0}
                        >
                            <option value="">-- Bitte wählen --</option>
                            {personen.map((p) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="formular__feld">
                    <label className="label">Betrag</label>
                    <input 
                        type="number" 
                        className="eingabe"
                        step="0.01"
                        min="0"
                        value={betrag}
                        onChange={(e) => setBetrag(e.target.value)}
                        placeholder="0,00"
                    />
                </div>

                <div className="formular__feld">
                    <label className="label">Kategorie</label>
                    <input
                        className="eingabe"
                        value={kategorie}
                        onChange={(e) => setKategorie(e.target.value)}
                        placeholder="z.B. Essen, Transport"
                    />
                </div>

                <div className="formular__feld">
                    <label className="label">Datum</label>
                    <input 
                        type="date" 
                        className="eingabe"
                        value={datum}
                        onChange={(e) => setDatum(e.target.value)}
                    />
                </div>

                <div className="formular__feld">
                    <label className="label">Beschreibung</label>
                    <textarea 
                        className="eingabe"
                        rows={1}
                        value={beschreibung}
                        onChange={(e) => setBeschreibung(e.target.value)}
                        placeholder="Optional, z.B. für Details"
                    />
                </div>

                {fehler && <p className="ist-fehler formular__aktionen">{fehler}</p>}

                <div className="formular__aktionen">
                    <button 
                        type="submit" 
                        className="knopf knopf--primaer"
                        disabled={laden || personen.length === 0}
                    >
                        {laden ? "Speichern..." : "Ausgabe speichern"}
                    </button>
                </div>
            </form>

            {/*Ausgaben-Liste */}
            <div className="abschnitt">
                <h2 className="untertitel">Ausgaben</h2>

                {/* Filter */}
                <form
                    onSubmit={(e) => e.preventDefault()}
                    className="formular abschnitt"
                    aria-label="Ausgaben filtern"
                >
                    <div className="formular__feld">
                        <label className="label">Person filtern</label>
                        <select
                            className="eingabe"
                            value={filterPerson}
                            onChange={(e) => setFilterPerson(e.target.value)}
                            disabled={personen.length === 0}
                        >
                            <option value="">Alle</option>
                            {personen.map((p) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="formular__feld">
                        <label className="label">Kategorie filtern</label>
                        <input
                            className="eingabe"
                            value={filterKategorie}
                            onChange={(e) => setFilterKategorie(e.target.value)}
                            placeholder="z.B. Essen"
                        />
                    </div>
                    <div className="formular__aktionen">
                        <button
                            type="button"
                            className="knopf"
                            onClick={() => { setFilterPerson(""); setFilterKategorie(""); }}
                        >
                            Filter zurücksetzen
                        </button>
                    </div>
                </form>
                        
                {laden ? (
                    <p className="hinweis">Lade Ausgaben...</p>
                ) : ausgaben.length === 0 ? (
                    <p className="hinweis">Keine Ausgaben vorhanden.</p>
                ) : (
                    <div className="liste">
                        {ausgaben.map((a) => (
                            <div key={a.id} className="karte karte--ausgabe">
                                <div className="betont">
                                    {personenName(a.personId)} * {a.kategorie || "—"}
                                </div>

                                <div className="betont">
                                    {a.betrag.toFixed(2)} €
                                </div>

                                <div className="text-klein">{a.beschreibung || "—"}</div>

                                <div>
                                    {Number(userId) === Number(a.personId) && (
                                        <button
                                            type="button"
                                            className="knopf"
                                            onClick={() => handleDelete(a.id)}
                                        >
                                            Löschen
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                </div>
            </main>
        );
    }