"use client";

import { useEffect, useState } from "react";

export default function ProfilPage() {
    const [userId, setUserId] = useState("");
    const [person, setPerson] = useState(null);
    const [name, setName] = useState("");
    const [pwNeu, setPwNeu] = useState("");
    const [fehler, setFehler] = useState("");
    const [ok, setOk] = useState("");
    const [laden, setLaden] = useState(false);

    useEffect(() => { 
        try {
            const saved = localStorage.getItem("ele_user_id");
            if (saved) setAuswahlId(saved);
        }
        catch {}
    }, []);

    useEffect(() => {
        if (!userId) return;
        fetch(`/api/people/${userId}`, { cache: "no-store" })
            .then(r => r.json())
            .then(data => {
                setPerson(data);
                setName(data.name || "");
            })
            .catch(() => setPerson(null));
    }, [userId]);

    // Funktion zum Speichern des Profils
    async function handleSave(e) {
        e.preventDefault();
        setFehler("");
        setOk("");
        if(!userId) {
            setFehler("Bitte eine Person auswählen.");
            return;
        }
        if (!name) {
            setFehler("Bitte einen Namen eingeben.");
            return;
        }
        try {
            setLaden(true);
            const payload = { name: name.trim() };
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
    if (!userId) {
        return (
            <main className="container">
                <h1 className="titel abschnitt">Profil</h1>
                <p className="hinweis">Bitte wähle eine Person aus, um das Profil anzuzeigen.</p>
            </main>
        );
    }

    return (
        <main className="container">
            <h1 className="titel abschnitt">Login</h1>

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
        </main>
    );
}
                   