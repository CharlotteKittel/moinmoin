"use client";

import { useEffect, useState } from "react";
import PersonenForm from "../../components/personenForm";
import Link from "next/link";

// Profil-Seite für die Verwaltung von Benutzerdaten
export default function ProfilPage() {
    const [initialisieren, setInitialisieren] = useState(true);
    const [userId, setUserId] = useState("");
    const [person, setPerson] = useState(null);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [pwNeu, setPwNeu] = useState("");
    const [fehler, setFehler] = useState("");
    const [ok, setOk] = useState("");
    const [laden, setLaden] = useState(false);

    // Initialisiere User ID aus localStorage
    useEffect(() => { 
        try {
            const saved = localStorage.getItem("ele_user_id");
            if (saved) setUserId(saved);
        }
        finally {setInitialisieren(false);}
    }, []);

    // Lade Personenliste
    useEffect(() => {
        fetch("/api/people", {cache: "no-store"})
            .then((r) => r.json())
            .then((d) => setPerson(Array.isArray(d) ? d : []))
            .catch(() => setPerson([]));
    }, []);

    // Lade Profildaten für ausgewählte Person
    useEffect(() => {
        if (!userId) return;
        let abort = false;
        fetch(`/api/people/${userId}`, { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Person nicht gefunden"))))
            .then(data => {
                setPerson(data);
                setName(String(data?.name || ""));
                setEmail(String(data?.email || ""));
            })
            .catch(() => setPerson(null));
    }, [userId]);

    // Funktion zum Speichern des Profils
    async function handleSave(e) {
        e.preventDefault();
        setFehler("");
        setOk("");
        if(!userId) {setFehler("Bitte eine Person auswählen.");}
        if (!name.trim()) {setFehler("Bitte einen Namen eingeben.");}
        
        try {
            setLaden(true);
            const payload = { 
                name: name.trim(),
                email: email.trim() || undefined,
             };
            if (pwNeu) payload.password = pwNeu;
            const antwort = await fetch(`/api/people/${userId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!antwort.ok) {
                const fehler = await antwort.json().catch(() => ({}));
                throw new Error(fehler.fehler || "Speichern fehlgeschlagen");
            }
            setOk("Profil erfolgreich aktualisiert.");
            setPwNeu("");
        }
        catch (fehler) {setFehler(fehler.message);}
        finally {setLaden(false);}
    }

    function handleChooseUser(e) {
        const wert = e.target.value;
        setUserId(wert);
        if (wert) {
            try { localStorage.setItem("ele_user_id", String(wert));} catch {}
        }
    }

    return (
        <main className="container">
            <h1 className="titel abschnitt">Login</h1>

            {initialisieren ?(
                <p className="hinweis">Lade Profil...</p>
            ) : !userId ? (
                <>
                    <p className="hinweis">Bitte wähle eine Person aus:</p>
                    <div className="formular abschnitt">
                        <div className="formular__feld">
                            <label className="label">Person auswählen</label>
                            <select className="eingabe" value={userId} onChange={handleChooseUser}>
                                <option value="">-- Bitte wählen --</option>
                                {person.map((p) => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </>
            ) : !person ? (
                <p className="ist-fehler">Profil nicht gefunden. Bitte versuche es später erneut.</p>
            ) : (
                <>
                    {fehler && <p className="ist-fehler">{fehler}</p>}
                    {ok && <p className="hinweis">{ok}</p>}

                    <form onSubmit={handleSave} className="formular abschnitt">
                        <div className="formular__feld">
                            <label className="label">Name</label>
                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="eingabe"
                                />
                        </div>

                        <div className="formular__feld">
                            <label className="label">E-Mail (optional)</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="eingabe"
                            />
                        </div>
                            
                        <div className="formular__feld">
                            <label className="label">Neues Passwort (optional)</label>
                            <input
                                type="password"
                                value={pwNeu}
                                onChange={(e) => setPwNeu(e.target.value)}
                                className="eingabe"
                                placeholder="Neues Passwort"
                            />
                        </div>

                        <div className="formular__action">
                            <button type="submit" className="knopf knopf--primaer" disabled={laden}>
                                {laden ? "Speichern..." : "Profil speichern"}
                            </button>
                        </div>
                    </form>
                </>
            )}
        </main>
    );
}
                        