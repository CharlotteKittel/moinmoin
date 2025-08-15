//Nur lokal, Daten sind nach Neustart weg.

export const db = { people: [] };

let _id = 1;
export const nextId = () => _id++;

 /* 
 * TODO: listPeople() für GET ergänzen.
 * TODO: update/delete für PUT/DELETE ergänzen.
 */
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

export function listPeople() {
    return db.people;
}
