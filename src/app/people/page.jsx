"use client";

import { useState } from "react";

export default function PeoplePage() {
  const [name, setName] = useState("");
  const [telefon, setTelefon] = useState("");
  const [email, setEmail] = useState("");
  const [fehler, setFehler] = useState("");

  function handleSubmit(e) {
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

    console.log("Person (lokal):", person);
    // TODO: später per fetch('/api/people', { method: 'POST', body: JSON.stringify(person) })

    // TODO: nach erfolgreichem Speichern Felder zurücksetzen
    setName("");
    setTelefon("");
    setEmail("");
  }

  return (
    <main className="container">
      <h1 className="titel">People</h1>

      <form onSubmit={handleSubmit} className="formular">
        <div className="formular_feld">
          <label className="label">Name</label>
          <input
            className="eingabe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="z. B. Max Mustermann"
          />
        </div>

        <div className="formular_feld">
          <label className="label">Telefon</label>
          <input
            className="eingabe"
            value={telefon}
            onChange={(e) => setTelefon(e.target.value)}
            placeholder="+49 ..."
          />
        </div>

        <div className="formular_feld">
          <label className="label">E-Mail</label>
          <input
            className="eingabe"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="MaxMustermann@emai.com"
          />
        </div>

        <div className="md:col-span-3">
          <button className="knopf knopf--primaer" type="submit">
            Speichern (lokal)
          </button>
        </div>

        {fehler && <p className="ist-fehler">{fehler}</p>}

      </form>

      <p className="hinweis">
        DevTools öffnen (F12) → Console: dort siehst du den gesendeten Datensatz.
      </p>
      {/*TODO: später hier Liste der Personen anzeigen*/}
    </main>
  );
}
