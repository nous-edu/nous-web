import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Button, Card } from "@/shared/ui";
import {
  getCareerBySlug,
  parseProgramFilters,
  SearchResultsView,
  slugifyQuery,
} from "@/features/search";

export const metadata: Metadata = {
  title: "Buscar programas",
  description:
    "Explora programas universitarios en Colombia con filtros por ciudad, modalidad, tipo, nivel y costo.",
};

interface BuscarPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function SearchResultsFallback() {
  return (
    <Card className="animate-pulse space-y-4">
      <div className="h-10 w-full rounded-lg bg-slate-200" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[0, 1, 2, 3, 4].map((index) => (
          <div key={index} className="h-10 rounded-lg bg-slate-100" />
        ))}
      </div>
    </Card>
  );
}

export default async function BuscarPage({ searchParams }: BuscarPageProps) {
  const params = await searchParams;
  const filters = parseProgramFilters(params);
  const query = filters.q ?? "";
  const career = query ? getCareerBySlug(slugifyQuery(query)) : undefined;

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <header className="space-y-1">
        <p className="text-sm font-medium text-mint-600">
          Catálogo de programas
        </p>
        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">
          {query ? `Programas para "${query}"` : "Explora programas"}
        </h1>
        <p className="text-sm text-ink-secondary">
          Compara opciones por ciudad, modalidad, tipo de universidad, nivel y
          costo por semestre.
        </p>
      </header>

      {career ? (
        <Card className="flex flex-col gap-3 border-mint-100 bg-mint-50/60 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="mint">{career.knowledgeArea}</Badge>
              <span className="text-xs text-ink-secondary">
                {career.programsCount} programas disponibles en el país
              </span>
            </div>
            <h2 className="text-lg font-bold text-navy-900">{career.name}</h2>
          </div>

          <Link href={`/carreras/${career.slug}`} className="shrink-0">
            <Button variant="secondary" size="sm">
              Ver ficha de la carrera
            </Button>
          </Link>
        </Card>
      ) : null}

      <Suspense fallback={<SearchResultsFallback />}>
        <SearchResultsView />
      </Suspense>
    </section>
  );
}
