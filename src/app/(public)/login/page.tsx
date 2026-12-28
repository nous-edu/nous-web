import type { Metadata } from "next";
import { PaseNousAuthModal } from "@/features/auth";
import { sanitizeRedirectPath } from "@/shared/api/routeGuard";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu Pase Nous como estudiante o universidad.",
};

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

/**
 * Página pública de inicio de sesión con diseño Pase Nous.
 */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect } = await searchParams;
  const redirectTo = redirect ? sanitizeRedirectPath(redirect, "") : undefined;
  return (
    <PaseNousAuthModal
      initialMode="login"
      redirectTo={redirectTo || undefined}
    />
  );
}
