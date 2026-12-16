import type { Metadata } from "next";
import { LoginForm } from "@/features/auth";
import { sanitizeRedirectPath } from "@/shared/api/routeGuard";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta de estudiante o universidad en Nous.",
};

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

/**
 * Página pública de inicio de sesión.
 */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect } = await searchParams;
  const redirectTo = redirect ? sanitizeRedirectPath(redirect, "") : undefined;

  return (
    <section className="bg-mint-50/40 py-12 sm:py-16">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Inicia sesión en Nous
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Continúa explorando carreras, favoritos o gestiona tus programas.
          </p>
        </div>

        <LoginForm redirectTo={redirectTo || undefined} />
      </div>
    </section>
  );
}
