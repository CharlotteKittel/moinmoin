import { createHash } from "crypto";

//Enthält Funktionen zur Passwort-Hashing und -Verifizierung
export function hashPassword(pw = "") {
    return createHash("sha256").update(String(pw)).digest("hex");
}

// Überprüft, ob das gegebene Passwort mit dem gespeicherten Hash übereinstimmt
export function verifyPassword(pw = "", hash = "") {
    return hashPassword(pw) === String(hash);
}
