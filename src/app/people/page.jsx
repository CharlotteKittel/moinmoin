"use client";

import { useEffect, useState } from "react";

export default function PeoplePage() {
    const [name, setName] = useState("");
    const [telefon, setTelefon] = useState("");
    const [email, setEmail] = useState("");
    const [fehler, setFehler] = useState("");
    const [laden, setLaden] = useState(false);

    const [personen, setPersonen] = useState([]);
    const [ladenListe, setLadenListe] = useState(false);

    async function fetchPeople() {
        try {
            setLadenListe(true);
            const antwort = await fetch("/api/people", { cache: "no-store" });
            if (!antwort.ok) {throw new Error("Fehler beim Laden der Personen");}
            const data = await antwort.json();
            setPersonen(Array.isArray(data) ? data : []);
        } 
        
        catch (fehler) {console.fehler(e);}
            // TODO: Fehlermeld anzeigen
        finally {setLadenListe(false);}
    }

    useEffect(() => { fetchPeople(); }, []);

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
                throw new Error(fehlerDaten?.fehler || "Fehler beim Speichern");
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

                {fehler && <p className="ist-fehler formular_aktionen">{fehler}</p>}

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
                                <div>
                                    <div className="betont">{p.name}</div>
                                    <div className="text-klein">{p.email || "—"}</div>
                                </div>
                            <div className="text-klein">{p.telefon || "—"}</div>

                            {/* TODO(B-8/B-9): Bearbeiten/Löschen-Buttons hier */}
                            </div>
                        ))}
                        </div>
                    )}
                    </div>
        </main>
    );
}
