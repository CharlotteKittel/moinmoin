import { hashPassword } from "./auth.js";

// Prozesweiter Singleton-Store für Dev
const KEY = "__ele_share_db__";
if (!globalThis[KEY]) {
    globalThis[KEY] = { people: [], _nextId: 1 };
}
export const db = globalThis[KEY];

export const nextId = () => db._nextId++;

// --- People-API ---

// Erstellt eine neue Person und gibt sie zurück
export function createPerson({ name, telefon = "", email = "", password = "" }) {
    if (!name || !name.trim()) {
        const fehler = new Error("Name ist erforderlich");
        fehler.status = 400;
        throw fehler;
    }
    const person = {
        id: nextId(),
        name: name.trim(),
        telefon: String(telefon),
        email: String(email),
        passwordHash: password ? hashPassword(password) : "",
    };
    db.people.push(person);
    return person;
}

// Gibt alle Personen zurück
export function listPeople() {
    return db.people;
}

// Gibt eine Person nach ID zurück oder null, wenn nicht gefunden
export function getPerson(id) {
    const num = Number(id);
    return db.people.find((p) => p.id === num) || null;
}

// Aktualisiert eine Person nach ID und gibt sie zurück, oder null, wenn nicht gefunden
export function updatePerson(id, patch) {
    const p = getPerson(id);
    if (!p) return null;
    if (patch.name !== undefined) {
        if (!patch.name || !patch.name.trim()) {
            const fehler = new Error("Name ist erforderlich");
            fehler.status = 400;
            throw fehler;
    }
        p.name = patch.name.trim();
    }

    if (patch.password !== undefined) {p.passwordHash = hashPassword(patch.password);}
    if (patch.telefon !== undefined) p.telefon = String(patch.telefon);
    if (patch.email !== undefined) p.email = String(patch.email);
    return p;s
}

// Löscht eine Person nach ID und gibt true zurück, wenn erfolgreich
export function deletePerson(id) {
    const num = Number(id);
    const idx = db.people.findIndex((p) => p.id === num);
    if (idx === -1) return false;
    db.people.splice(idx, 1);
    return true;
}

// --- Ausgaben-API ---

if (!db.ausgaben) db.ausgaben = [];

/** Neue Ausgabe anlegen*/

export function createExpense({ personId, betrag, kategorie = "", datum = "", beschreibung = "" }) {
    const pid = Number(personId);
    if (!getPerson(pid)) {
        const fehler = new Error("Person nicht gefunden");
        fehler.status = 404;
        throw fehler;
    }
    
    const betragNum = Number(betrag);
    if (isNaN(betragNum) || betragNum < 0) {
        const fehler = new Error("Betrag muss eine positive Zahl sein");
        fehler.status = 400;
        throw fehler;
    }

    const ausgaben = {
        id: nextId(),
        personId: pid,
        betrag: Math.round(betragNum * 100) / 100, // auf 2 Dezimalstellen runden
        kategorie: String(kategorie || ""),
        // TODO: Default-Datum nutzt UTC-Zeit, sollte aber lokales Datum sein
        datum: datum ? String(datum): new Date().toISOString().slice(0, 10), // YYYY-MM-DD
        beschreibung: String(beschreibung || ""),
    };
    db.ausgaben.push(ausgaben);
    return ausgaben;
}

//Gibt alle Ausgaben zurück
export function listExpenses() {
    //TODO: Sortierung nach Datum
    return db.ausgaben;
}

// Gibt eine Ausgabe nach ID zurück
export function getExpense(id) {
   return db.ausgaben.find((e) => e.id === Number(id)) || null;
}

// Aktualisiert eine Ausgabe nach ID
export function updateExpense(id, patch) {
    const ausgaben = getExpense(id);
    if (!ausgaben) return null;

    if (patch.personId !== undefined) {
        const pid = Number(patch.personId);
        if (!getPerson(pid)) {
            const fehler = new Error("Person nicht gefunden");
            fehler.status = 404;
            throw fehler;
        }
        ausgaben.personId = pid;
    }

    if (patch.betrag !== undefined) {
        const betragNum = Number(patch.betrag);
        if (!Number.isFinite(betragsNUM)) {
            const fehler = new Error("Betrag muss eine positive Zahl sein");
            fehler.status = 400;
            throw fehler;
        }
        ausgaben.betrag = betragNum
    }

    if (patch.kategorie !== undefined) ausgaben.kategorie = String(patch.kategorie || "");
    //TODO: Datum-Formatierung prüfen
    if (patch.datum!== undefined) e.datum = String(patch.datum || "");
    if (patch.beschreibung !== undefined) ausgaben.beschreibung = String(patch.beschreibung || "");
    return ausgaben;
}

// Löscht eine Ausgabe nach ID und gibt true zurück, wenn erfolgreich
export function deleteExpense(id) {
    const index = db.ausgaben.findIndex((e) => e.id === Number(id));
    if (index === -1) return false;
    db.ausgaben.splice(index, 1);
    return true;
}
