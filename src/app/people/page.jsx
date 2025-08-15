"use client";

import { useEffect, useState } from "react";

export default function PeoplePage() {

    // Zustand für die Formulareingaben
    const [name, setName] = useState("");
    const [telefon, setTelefon] = useState("");
    const [email, setEmail] = useState("");
    const [fehler, setFehler] = useState("");
    const [laden, setLaden] = useState(false);

    // Zustand für die Personenliste
    const [personen, setPersonen] = useState([]);
    const [ladenListe, setLadenListe] = useState(false);

    // Zustand für Bearbeitung
    const [bearbeitenId, setBearbeitenId] = useState(null); // für zukünftige Bearbeitungsfunktion   
    const [bearbeitenName, setBearbeitenName] = useState("");
    const [bearbeitenTelefon, setBearbeitenTelefon] = useState("");
    const [bearbeitenEmail, setBearbeitenEmail] = useState("");
    const [bearbeitenLaden, setBearbeitenLaden] = useState(false);

    // Funktion zum Laden der Personenliste
    async function fetchPeople() {
        try {
            setLadenListe(true);
            const antwort = await fetch("/api/people", { cache: "no-store" });
            if (!antwort.ok) {throw new Error("Fehler beim Laden der Personen");}
            const data = await antwort.json();
            setPersonen(Array.isArray(data) ? data : []);
        } 
        
        catch (fehler) {
            console.error(fehler);
            setFehler("Konnte Personen nicht laden.");}
        finally {setLadenListe(false);}
    }

    useEffect(() => { fetchPeople(); }, []);

    // Funktion zum Speichern einer neuen Person
    async function handleSubmit(e) {
        e.preventDefault();
        setFehler("");

        // TODO: zusätzliche Feld-Checks (Email-Format, Telefon)
        if (!name.trim()) {
            setFehler("Bitte einen Namen eingeben.");
            return;
        }

        const person = {
            name: name.trim(),
            telefon: telefon.trim(),
            email: email.trim(),
        };

        try {
            setLaden(true);

            const antwort = await fetch("/api/people", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(person),
            });

            if (!antwort.ok) {
                const fehlerDaten = await antwort.json().catch(() => ({}));
                throw new Error(fehlerDaten?.fehler ||" Fehler beim Speichern");
            }

            //nach erfolgreichem Speichern werden Felder zurücksetzen      
            setName("");
            setTelefon("");
            setEmail("");

            await fetchPeople(); // Personenliste neu laden
        } 
        
        catch (err) {setFehler(err.message);} 
        finally {setLaden(false);}
    }

    // Funktion zum Löschen einer Person
    async function handleDelete(id) {
        if (!confirm("Bist du sicher, dass du diese Person löschen möchtest?")) return;

        try {
            setLadenListe(true);
            const antwort = await fetch(`/api/people/${id}`, { method: "DELETE" });
            console.log("DELETE status:", antwort.status);
            
            if (antwort.status === 404) {
                await fetchPeople();
                setFehler("Person nicht gefunden oder bereits gelöscht.");
                return;
            }
            
            if (!antwort.ok) {
                let nachricht = `Fehler beim Löschen (HTTP ${antwort.status})`;
                try {
                    const fehlerDaten = await antwort.json();
                    nachricht = fehlerDaten?.fehler || nachricht;
                } 
                catch {
                    const text = await antwort.text();
                    if (text) nachricht = text;
                }
                throw new Error(nachricht);
            }
            await fetchPeople();
            setFehler("");
        }
        catch (fehler) {setFehler(fehler instanceof Error ? fehler.nachricht : String(fehler));}
        finally {setLadenListe(false);}
    }

    function handleEdit(p) {
        setFehler("");
        setBearbeitenId(p.id);
        setBearbeitenName((p.name) || "");;
        setBearbeitenTelefon((p.telefon) || "");
        setBearbeitenEmail((p.email) || "");
    }

    function handleEditCancel() {
        setBearbeitenId(null);
        setBearbeitenName("");
        setBearbeitenTelefon("");
        setBearbeitenEmail("");
    }

    async function handleEditSubmit() {
        if (!bearbeitenId) return;
        if (!bearbeitenName.trim()) {
            setFehler("Bitte einen Namen eingeben.");
            return;
        }

        try {
            setBearbeitenLaden(true);
            const antwort = await fetch(`/api/people/${bearbeitenId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: bearbeitenName.trim(),
                    telefon: bearbeitenTelefon.trim(),
                    email: bearbeitenEmail.trim(),
                }),
            });
            if (!antwort.ok) {
                const fehlerDaten = await antwort.json().catch(() => ({}));
                throw new Error(fehlerDaten?.fehler || "Fehler beim Aktualisieren");
            }
            await fetchPeople();
            handleEditCancel();
        }
        catch (fehler) {setFehler(fehler.message);}
        finally {setBearbeitenLaden(false);}
    }




    return (
        <main className="container">
            <h1 className="titel abschnitt">Personen</h1>

            <form onSubmit={handleSubmit} className="formular abschnitt">
                <div className="formular__feld">
                    <label className="label">Name</label>
                    <input
                        className="eingabe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="z. B. Max Mustermann"
                        autoComplete="name"
                    />
                </div>

                <div className="formular__feld">
                    <label className="label">Telefon</label>
                    <input
                        className="eingabe"
                        type="tel"
                        value={telefon}
                        onChange={(e) => setTelefon(e.target.value)}
                        placeholder="+49 …"
                        autoComplete="tel"
                    />
                </div>

                <div className="formular__feld">
                    <label className="label">E-Mail</label>
                    <input
                        className="eingabe"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="max@example.com"
                        autoComplete="email"
                    />
                </div>

                {fehler && <p className="ist-fehler formular__aktionen">{fehler}</p>}

                <div className="formular__aktionen">
                    <button className="knopf knopf--primaer" type="submit" disabled={laden}>
                        {laden ? "Speichere…" : "Person speichern"}
                    </button>
                </div>
            </form>

            <p className="hinweis">
                DevTools öffnen (F12) → Console: dort siehst du den gesendeten Datensatz.
            </p>
            
            <div className="abschnitt">
                <h2 className="untertitel">Personenliste</h2>
                
                {ladenListe ? (
                    <p className="hinweis">Lade Personen…</p>
                ) : personen.length === 0 ?(
                    <p className="hinweis">Keine Personen gefunden.</p>
                ) : (
                    <div className="liste">
                        {personen.map((p) => (
                            <div key={p.id} className="karte karte--person">
                                {bearbeitenId === p.id ? (
                                    // Bearbeitungsmodus
                                    <div className="w-full">
                                        <div className="formular abschnitt">
                                            <div className="formular__feld">
                                                <label className="label">Name</label>
                                                <input
                                                    className="eingabe"
                                                    value={bearbeitenName}
                                                    onChange={(e) => setBearbeitenName(e.target.value)}
                                                    placeholder="z. B. Max Mustermann"
                                                    autoComplete="name"
                                                />
                                            </div>
                                            <div className="formular__feld">
                                                <label className="label">Telefon</label>
                                                <input
                                                    className="eingabe"
                                                    type="tel"
                                                    value={bearbeitenTelefon}
                                                    onChange={(e) => setBearbeitenTelefon(e.target.value)}
                                                    placeholder="+49 …"
                                                    autoComplete="tel"
                                                />
                                            </div>
                                            <div className="formular__feld">
                                                <label className="label">E-Mail</label>
                                                <input
                                                    className="eingabe"
                                                    type="email"
                                                    value={bearbeitenEmail}
                                                    onChange={(e) => setBearbeitenEmail(e.target.value)}
                                                    placeholder=""
                                                    autoComplete="email"
                                                />
                                            </div>

                                            <div className="formular__aktionen">
                                                <button
                                                    type="button"
                                                    className="knopf knopf--primaer"
                                                    onClick={handleEditSubmit}
                                                    disabled={bearbeitenLaden}
                                                >
                                                    {bearbeitenLaden ? "Aktualisiere…" : "Aktualisieren"}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="knopf"
                                                    onClick={handleEditCancel}
                                                    >
                                                    Abbrechen
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (

                                // Normalmodus
                                <>
                                    <div>
                                        <div className="betont">{p.name}</div>
                                        <div className="text-klein">{p.email || "—"}</div>
                                    </div>
                                    <div className="text-klein">{p.telefon || "—"}</div>
                                    <div>
                                        <button 
                                            type="button" 
                                            className="knopf" 
                                            onClick={() => handleEdit(p)}>
                                            Bearbeiten
                                        </button> {" "}
                                        <button 
                                            type="button" 
                                            className="knopf" 
                                            onClick={() => handleDelete(p.id)}>
                                            Löschen
                                        </button>
                                    </div>
                                </>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
