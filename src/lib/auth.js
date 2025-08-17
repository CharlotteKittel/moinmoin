import { createHash } from "crypto";

export function hashPassword(pw = "") {
    return createHash("sha256").update(String(pw)).digest("hex");
}

export function verifyPassword(pw = "", hash = "") {
    return hashPassword(pw) === String(hash);
}
