"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
    const router = useRouter();
    const [zeigLogin, setZeigLogin] = useState(false);

    // Login-Form
    const [personen, setPersonen] = useState([]);
    const [auswahlId, setAuswahlId] = useState("");
    const [pwLogin, setPwLogin] = useState("");
    const [fehler, setFehler] = useState("");
    const [laden, setLaden] = useState(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem("ele_user_id");
            if (!saved) setZeigLogin(true);
        }
        catch {setZeigLogin(true);}
        fetch("/api/people", { cache: "no-store" })
            .then(r=> r.json().then(d => setPersonen(Array.isArray(d) ? d : [])))
            .catch(() => setPersonen([]));
    }, []);

    // Funktion zum Einloggen
    async function handleLogin(e) {
        e.preventDefault();
        setFehler("");
        if (!auswahlId || !pwLogin) {
            setFehler("Bitte eine Person auswählen und Passwort eingeben.");
            return;
        }
        try {
            setLaden(true);
            const antwort = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: auswahlId, password: pwLogin }),
            });
            if (!antwort.ok) {
                const fehler = await antwort.json().catch(() => ({}));
                throw new Error (fehler.fehler || "Login fehlgeschlagen");
            }
            const data = await antwort.json();
            localStorage.setItem("ele_user_id", String(data.id));
            setZeigLogin(false);
            router.push("/expenses");
        } 
        catch (fehler) {setFehler(fehler.message);}
        finally {setLaden(false);}
    }

    return (
        <main className="container">
            <h1 className="titel abschnitt">EleShare</h1>
            <p className="hinweis">Gemeinsam Ausgaben teilen und verwalten</p>

            {zeigLogin && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
                    role="dialog"   
                    aria-modal="true"
                >
                    <div className="karte w-full max-w-md">
                        <h2 className="untertitel">Einloggen</h2>
                        {fehler && <p className="ist-fehler">{fehler}</p>}
                        <form onSubmit={handleLogin} className="formular">
                            <label className="label">Ich bin:</label>
                                <select
                                    value={auswahlId}
                                    onChange={(e) => setAuswahlId(e.target.value)}
                                    className="eingabe"
                                >
                                    <option value="">-- Bitte wählen --</option>
                                    {personen.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            <div className="formular__feld">
                                <label className="label">Passwort</label>
                                <input
                                    type="password"
                                    value={pwLogin}
                                    onChange={(e) => setPwLogin(e.target.value)}
                                    className="eingabe"
                                    placeholder="*********"
                                />
                            </div>
                            <div className="formular__feld">
                                <button type="submit" className="knopf knopf--primaer" disabled={laden}>
                                    {laden ? "Einloggen..." : "Einloggen"}
                                </button>
                            </div>
                            <div className="formular__aktionen">
                              <Link href="/register" className="knopf">
                              Registrieren
                            </Link>
                          </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}
