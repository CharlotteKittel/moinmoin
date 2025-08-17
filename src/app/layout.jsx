import "./globals.css";
import Navigation from "../components/Navigation";

// Metadaten für die gesamte App
export const metadata = {
  title: "EleShare",
  description: "Gemeinsam Ausgaben teilen und verwalten",
};

// RootLayout für die gesamte App
export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>
        <Navigation />
        {children}
      </body>
    </html>
  );
}
