import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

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
    <html lang="es" className={inter.variable}>
      <body className="min-h-screen bg-surface-page text-ink-primary antialiased">
        {children}
      </body>
    </html>
  );
}
