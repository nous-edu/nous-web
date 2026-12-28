import type { Metadata } from "next";
import { VocationalTestWizard } from "@/features/vocational-test";

export const metadata: Metadata = {
  title: "Test vocacional RIASEC",
  description:
    "Responde el test vocacional paso a paso para descubrir tu perfil RIASEC y recibir carreras recomendadas.",
};

export default function TestVocacionalPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <header className="space-y-1">
        <p className="text-sm font-medium text-mint-600">
          Orientación vocacional
        </p>
        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">
          Test vocacional RIASEC
        </h1>
        <p className="text-sm text-ink-secondary">
          Responde con sinceridad qué tanto disfrutas cada actividad. Al
          finalizar verás tu perfil gráfico y las carreras más afines a ti.
        </p>
      </header>

      <VocationalTestWizard />
    </section>
  );
}
