import type { Metadata } from "next";
import { PaseNousAuthModal, type RegistrationRoleTab } from "@/features/auth";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Crea tu Pase Nous como estudiante o registra tu universidad en Nous.",
};

interface RegistroPageProps {
  searchParams: Promise<{ tipo?: string }>;
}

/**
 * Página pública de registro para estudiantes y universidades.
 */
export default async function RegistroPage({
  searchParams,
}: RegistroPageProps) {
  const { tipo } = await searchParams;
  const initialTab: RegistrationRoleTab =
    tipo === "universidad" ? "universidad" : "estudiante";

  return (
    <PaseNousAuthModal initialMode="register" initialRoleTab={initialTab} />
  );
}
