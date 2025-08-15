// Prozesweiter Singleton-Store für Dev
const KEY = "__ele_share_db__";
if (!globalThis[KEY]) {
    globalThis[KEY] = { people: [], _nextId: 1 };
}
export const db = globalThis[KEY];

export const nextId = () => db._nextId++;

// --- People-API ---

// Erstellt eine neue Person und gibt sie zurück
export function createPerson({ name, telefon = "", email = "" }) {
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
    if (patch.telefon !== undefined) p.telefon = String(patch.telefon);
    if (patch.email !== undefined) p.email = String(patch.email);
    return p;
}

// Löscht eine Person nach ID und gibt true zurück, wenn erfolgreich
export function deletePerson(id) {
    const num = Number(id);
    const idx = db.people.findIndex((p) => p.id === num);
    if (idx === -1) return false;
    db.people.splice(idx, 1);
    return true;
}
