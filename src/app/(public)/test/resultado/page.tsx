import type { Metadata } from "next";
import { TestResultsView } from "@/features/vocational-test";

export const metadata: Metadata = {
  title: "Resultado del test vocacional",
  description:
    "Explora tu perfil RIASEC y las carreras recomendadas según tus respuestas.",
};

export default function TestResultadoPage() {
  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <header className="space-y-1">
        <p className="text-sm font-medium text-mint-600">Resultados del test</p>
        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">
          Tu perfil vocacional
        </h1>
        <p className="text-sm text-ink-secondary">
          Revisa tus áreas dominantes en el modelo RIASEC y explora las carreras
          recomendadas para ti.
        </p>
      </header>

      <TestResultsView />
    </section>
  );
}
