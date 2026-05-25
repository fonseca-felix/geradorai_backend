import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BahAjuda - Gerador de Redações Humanizadas",
  description: "Gerador de redações humanizadas, corretor de textos para vestibulares (ENEM, FUVEST, UNICAMP, UNESP e mais) e humanizador de textos.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="bg-[var(--background)]">
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
