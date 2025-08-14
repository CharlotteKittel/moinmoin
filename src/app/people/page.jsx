"use client";

import { useState } from "react";

export default function PeoplePage() {
    const [name, setName] = useState("");
    const [telefon, setTelefon] = useState("");
    const [email, setEmail] = useState("");
    const [fehler, setFehler] = useState("");
    const [laden, setLaden] = useState(false);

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

            //nach erfolgreichem Speichern werden Felder zurücksetzen      setName("");
            setTelefon("");
            setEmail("");

        // TODO: Personenliste neu laden (GET /api/people)
        } 
        
        catch (err) {setFehler(err.message);} 
        finally {setLaden(false);}
  }

    return (
        <main className="container">
            <h1 className="titel">Personen</h1>

            <form onSubmit={handleSubmit} className="formular">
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

                {fehler && <p className="ist-fehler">{fehler}</p>}

                <div className="md:col-span-3">
                    <button className="knopf knopf--primaer" type="submit" disabled={laden}>
                        {laden ? "Speichere…" : "Person speichern"}
                    </button>
                </div>
            </form>

            <p className="hinweis">
                DevTools öffnen (F12) → Console: dort siehst du den gesendeten Datensatz.
            </p>
            {/* TODO: Hier die Personenliste aus GET /api/people einblenden */}
        </main>
    );
}
