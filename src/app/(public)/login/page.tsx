import type { Metadata } from "next";
import { PaseNousAuthModal } from "@/features/auth";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu Pase Nous como estudiante o universidad.",
};

/**
 * Página pública de inicio de sesión con diseño Pase Nous.
 */
export default function LoginPage() {
  return <PaseNousAuthModal initialMode="login" />;
}
