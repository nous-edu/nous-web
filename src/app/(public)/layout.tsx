import React from "react";
import { getSession } from "@/shared/api/session";
import { Footer, Navbar } from "@/shared/ui";

/**
 * Layout base del portal público para estudiantes.
 */
export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSession();

  return (
    <div className="flex min-h-screen flex-col bg-surface-page">
      <Navbar user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
