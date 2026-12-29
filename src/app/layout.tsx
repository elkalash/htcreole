import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rele — Asistan Kreyòl pou Biznis Ou",
  description: "Resepsyonis IA an Kreyòl Ayisyen: reponn apèl, pran randevou, pale sou WhatsApp, ak vwa ou kreye.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hat">
      <body>{children}</body>
    </html>
  );
}
