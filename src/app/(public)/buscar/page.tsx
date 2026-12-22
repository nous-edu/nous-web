import Link from "next/link";
import { Card, Button } from "@/shared/ui";
import { getCareerBySlug } from "@/features/search";

interface BuscarPageProps {
  searchParams: Promise<{ q?: string; ciudad?: string }>;
}

export default async function BuscarPage({ searchParams }: BuscarPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const city = params.ciudad?.trim() ?? "";
  const slug = query
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const career = getCareerBySlug(slug);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-sm text-ink-secondary">Resultados de búsqueda</p>
      <h1 className="mt-1 text-2xl font-bold text-navy-900">
        {query ? `Carreras para "${query}"` : "Explora carreras"}
      </h1>
      {city ? (
        <p className="mt-2 text-sm text-ink-secondary">Ciudad: {city}</p>
      ) : null}

      {career ? (
        <Card className="mt-6">
          <p className="text-xs font-medium text-ink-secondary">
            {career.knowledgeArea}
          </p>
          <h2 className="mt-1 text-lg font-bold text-navy-900">
            {career.name}
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            {career.programsCount} programas disponibles
          </p>
          <Link href={`/carreras/${career.slug}`} className="mt-4 inline-block">
            <Button>Ver carrera</Button>
          </Link>
        </Card>
      ) : (
        <Card className="mt-6">
          <p className="text-sm text-ink-secondary">
            {query
              ? "No encontramos coincidencias exactas para esta búsqueda."
              : "Escribe una carrera para comenzar tu búsqueda."}
          </p>
        </Card>
      )}
    </section>
  );
}
