"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";  

export default function LoginPage() {
    const router = useRouter();

    // UI-State
    const [zeigLogin, setZeigLogin] = useState(false);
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
        catch {setZeigLogin(true); }
        fetch("/api/people", {cache: "no-store"})
            .then((r) => r.json())
            .then((d) => setPersonen(Array.isArray(d) ? d : []))
            .catch(() => setPersonen([]));
        }, []);

    async function handleLogin(e) {
        e.preventDefault();
        setFehler("");
        if (!auswahlId || !pwLogin) {
            setFehler("Bitte wähle eine Person und gib das Passwort ein.");
            return;
        }
        try {
            setLaden(true);
            const antwort = await fetch("/api/auth/login/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: Number(auswahlId), password: pwLogin }),
                credentials: "include",
            });
            const data = await antwort.json().catch(() => ({}));
            if (!antwort.ok) {throw new Error(data.fehler || "Login fehlgeschlagen");}
            localStorage.setItem("ele_user_id", String(data.id));
            setZeigLogin(false);
            router.push("/expenses");
        } 
        catch (fehler) {setFehler(fehler.message);} 
        finally {setLaden(false);}
    }

    return (
        <main className="container">
            <h1 className="titel abschnitt">Eleshare</h1>
            <p className="hinweis">Gemeinsam Ausgaben teilen und verwalten</p>
           
            {zeigLogin && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
                    <div className="karte w-full max-w-md">
                        <h2 className="untertitel">Einloggen</h2>
                        {fehler && <p className="ist-fehler">{fehler}</p>}
                        <form onSubmit={handleLogin} className="formular">
                            <div className="formular__feld">
                                <label className="label">Ich bin:</label>
                                <select className="eingabe" value={auswahlId} onChange={(e) => setAuswahlId(e.target.value)}>
                                    <option value="">-- Bitte wählen --</option>
                                    {personen.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div className="formular__feld">
                                <label className="label">Passwort</label>
                                <input type="password" className="eingabe" value={pwLogin} onChange={(e) => setPwLogin(e.target.value)} />
                            </div>
                            <div className="formular__aktionen">
                                <button className="knopf knopf--primaer" disabled={laden}>
                                    {laden ? "Einloggen..." : "Einloggen"}
                                </button>
                            </div>
                            <p className="hinweis">
                                Neu hier? <Link href="/register" className="underline">Registrieren</Link>
                            </p>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}