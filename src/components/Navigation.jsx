"use client";

import Link from "next/link";

// Navigation-Komponente für die Hauptnavigation der Anwendung
export default function Navigation() {
    async function handleLogout() {
        await fetch("/api/auth/logout", {method: "POST", credentials: "include"});
        try { localStorage.removeItem("ele_user_id");}
        catch {}
        location.href = "/";
    }

    return (
        <nav className="flex gap-4 p-3 border-b">
            <Link href="/" className="nav-link">Login</Link>
            <Link href="/register" className="nav-link">Registrieren</Link>
            <Link href="/expenses" className="nav-link">Ausgaben</Link>
            <Link href="/profil" className="nav-link">Profil</Link>
            <Link href="/dashboard" className="nav-link">Dashboard</Link>
            <button onClick={handleLogout} className="nav-link logout-button">Logout</button>
        </nav>
    );
}