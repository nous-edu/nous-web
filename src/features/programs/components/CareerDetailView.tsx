import Link from "next/link";
import { Badge, Button, Card } from "@/shared/ui";
import { UNIVERSITY_TYPE_LABELS } from "@/features/search/constants";
import type { CareerDetail } from "../types";

export interface CareerDetailViewProps {
  career: CareerDetail;
}

/**
 * Vista de detalle de carrera (`GET /api/careers/{slug}`).
 */
export function CareerDetailView({ career }: CareerDetailViewProps) {
  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <nav
        aria-label="Migas de pan"
        className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary"
      >
        <Link href="/" className="hover:text-navy-900">
          Inicio
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/buscar" className="hover:text-navy-900">
          Buscar
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-navy-900">{career.name}</span>
      </nav>

      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="mint">{career.knowledgeArea}</Badge>
          <Badge variant="neutral">RIASEC: {career.riasecCodes}</Badge>
        </div>

        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">
          {career.name}
        </h1>

        <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {career.description}
        </p>

        <div>
          <Link href={`/buscar?q=${encodeURIComponent(career.name)}`}>
            <Button>Ver programas disponibles</Button>
          </Link>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card padding="lg" className="space-y-2">
          <h2 className="text-lg font-bold text-navy-900">Perfil de egreso</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {career.graduateProfile}
          </p>
        </Card>

        <Card padding="lg" className="space-y-2">
          <h2 className="text-lg font-bold text-navy-900">Campo laboral</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {career.jobField}
          </p>
        </Card>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-navy-900">
          Universidades que ofrecen {career.name} ({career.universities.length})
        </h2>

        {career.universities.length === 0 ? (
          <Card>
            <p className="text-sm text-ink-secondary">
              Aún no hay universidades registradas para esta carrera.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {career.universities.map((university) => (
              <Card
                key={university.id}
                interactive
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <Badge variant="neutral">
                    {UNIVERSITY_TYPE_LABELS[university.type]}
                  </Badge>
                  <h3 className="text-base font-bold text-navy-900">
                    {university.name}
                  </h3>
                  <p className="text-xs text-ink-secondary">
                    {university.city}
                  </p>
                </div>

                <Link href={`/universidades/${university.id}`}>
                  <Button variant="secondary" size="sm" fullWidth>
                    Ver universidad
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
