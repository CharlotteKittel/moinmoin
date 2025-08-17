// src/app/layout.jsx
"use client";

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

export default function RootLayout({ children }) {
  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    localStorage.removeItem("ele_user_id");
    location.href = "/"; // oder router.push("/")
  }

  return (
    <html lang="de">
      <body>
        <nav className="flex gap-4 p-3 border-b">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/expenses">Expenses</Link>
          <Link href="/profil">People</Link>
          <button className="knopf" onClick={handleLogout}>Logout</button>
        </nav>
        {children}
      </body>
    </html>
  );
}
