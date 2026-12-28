import type { Metadata } from "next";
import { PaseNousAuthModal } from "@/features/auth";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu Pase Nous como estudiante en Nous.",
};

/**
 * Página pública de registro para estudiantes.
 */
export default function RegistroPage() {
  return (
    <PaseNousAuthModal initialMode="register" initialRoleTab="estudiante" />
  );
}
