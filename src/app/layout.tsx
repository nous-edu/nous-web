import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Nous | Encuentra dónde estudiar lo que te gusta",
    template: "%s | Nous",
  },
  description:
    "Plataforma de orientación vocacional y exploración de carreras universitarias en Colombia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-surface-page text-ink-primary antialiased">
        {children}
      </body>
    </html>
  );
}
