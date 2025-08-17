"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Registrierungsseite für neue Benutzer
export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [telefon, setTelefon] = useState("");
    const [password, setPassword] = useState("");
    const [fehler, setFehler] = useState("");
    const [ok, setOk] = useState("");
    const [laden, setLaden] = useState(false);

    // Funktion zum Registrieren einer neuen Person
    async function handleSubmit(e) {
        e.preventDefault();
        setFehler(""); 
        setOk("");
        if (!name || !password) {
            setFehler("Name und Passwort sind Pflicht.");
            return;
        }
        try {
            setLaden(true);
            const r = await fetch("/api/people",{
                method:"POST",
                headers:{ "Content-Type":"application/json" },
                body: JSON.stringify({ name: name.trim(), email: email.trim(), telefon: telefon.trim, password }),
            });
            if (!r.ok) {
                const j = await r.json().catch(()=>({}));
                throw new Error(j.fehler || "Registrierung fehlgeschlagen");
            }
            setOk("Registrierung erfolgreich. Bitte einloggen.");
            setTimeout(()=> router.push("/"), 800);
    } 
    catch (fehler) {setFehler(fehler.message);} 
    finally {setLaden(false);}
}

  return (
    <main className="container">
        <h1 className="titel abschnitt">Registrieren</h1>
        {fehler && <p className="ist-fehler">{fehler}</p>}
        {ok && <p className="hinweis">{ok}</p>}

        <form onSubmit={handleSubmit} className="formular abschnitt">
            <div className="formular__feld">
                <label className="label">Name *</label>
                <input className="eingabe" value={name} onChange={e=>setName(e.target.value)} />
            </div>
            <div className="formular__feld">
                <label className="label">E-Mail</label>
                <input className="eingabe" type="email" value={email} onChange={e=>setEmail(e.target.value)} />
            </div>
            <div className="formular__feld">
                <label className="label">Telefon</label>
                <input className="eingabe" value={telefon} onChange={e=>setTelefon(e.target.value)} />
            </div>
            <div className="formular__feld">
                <label className="label">Passwort *</label>
                <input className="eingabe" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
            </div>
            <div className="formular__aktionen">
                <button className="knopf knopf--primaer" disabled={laden}>
                    {laden ? "Speichern…" : "Registrieren"}
                </button>
            </div>
        </form>
    </main>
  );
}
