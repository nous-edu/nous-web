import React from "react";
import { Footer, Navbar } from "@/shared/ui";

/**
 * Layout base del portal público para estudiantes.
 */
export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-page">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
