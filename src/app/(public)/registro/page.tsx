import type { Metadata } from "next";
import { RegisterTabs, type RegistrationRoleTab } from "@/features/auth";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Regístrate como estudiante o solicita el registro de tu universidad en Nous.",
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
    <section className="bg-mint-50/40 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Crea tu cuenta en Nous
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Elige tu perfil para comenzar como estudiante o registrar tu
            institución.
          </p>
        </div>

        <RegisterTabs initialTab={initialTab} />
      </div>
    </section>
  );
}
