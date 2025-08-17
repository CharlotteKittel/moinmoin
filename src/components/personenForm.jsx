"use client";

// PersonenForm-Komponente für die Eingabe von Personendaten
export default function PersonenForm({ name, setName, email, setEmail, onSubmit}) {
    return (
        <form onSubmit={onSubmit} className="formular abschnitt">
            <div className="formular__feld">
                <label className="label">Name</label>
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="eingabe"
                    required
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
            <div className="formular__aktionen">
                <button type="submit" className="knopf knopf--primaer">
                    Speichern
                </button>   
                <button type="submit" className="knopf">Speichern</button>
            </div>
        </form>
    );
}
