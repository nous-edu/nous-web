import Link from "next/link";
import { Badge, Button, Card } from "@/shared/ui";
import { formatCop } from "@/features/search";
import {
  MODALITY_LABELS,
  PROGRAM_LEVEL_LABELS,
  UNIVERSITY_TYPE_LABELS,
} from "@/features/search/constants";
import type { UniversityDetail } from "../types";

export interface UniversityDetailViewProps {
  university: UniversityDetail;
}

function getUniversityInitials(name: string): string {
  const words = name
    .replace(/\b(de|del|la|las|los|y|en)\b/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return (
    words
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "U"
  );
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Perfil público de universidad aprobada (`GET /api/universities/{id}`) según 12-diseno-ui.md.
 */
export function UniversityDetailView({
  university,
}: UniversityDetailViewProps) {
  const hasSafeWebsite = isSafeHttpUrl(university.website);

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
        <span className="font-medium text-navy-900">{university.name}</span>
      </nav>

      <Card padding="none" className="overflow-hidden">
        <div
          className="h-32 w-full bg-gradient-to-r from-navy-950 via-navy-800 to-mint-600 sm:h-44"
          aria-hidden="true"
        />

        <div className="space-y-4 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-start gap-4">
              <div
                className="-mt-12 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-4 border-surface-card bg-navy-900 text-lg font-bold text-white shadow-sm"
                aria-hidden="true"
              >
                {getUniversityInitials(university.name)}
              </div>

              <div className="space-y-2 pt-1">
                <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">
                  {university.name}
                </h1>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="success" dot>
                    Verificada
                  </Badge>
                  <Badge variant="neutral">
                    {UNIVERSITY_TYPE_LABELS[university.type]}
                  </Badge>
                  <Badge variant="neutral">{university.city}</Badge>
                  {university.highQualityAccreditation ? (
                    <Badge variant="mint" dot>
                      Acreditación Alta Calidad
                    </Badge>
                  ) : null}
                </div>
              </div>
            </div>

            {hasSafeWebsite ? (
              <a
                href={university.website}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0"
              >
                <Button variant="secondary" size="sm">
                  Sitio web oficial
                </Button>
              </a>
            ) : null}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card padding="lg" className="space-y-3">
            <h2 className="text-lg font-bold text-navy-900">
              Información general
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {university.description}
            </p>

            <dl className="grid grid-cols-2 gap-4 border-t border-border-subtle pt-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-ink-muted">NIT</dt>
                <dd className="mt-1 text-sm font-semibold text-navy-900">
                  {university.nit}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Tipo</dt>
                <dd className="mt-1 text-sm font-semibold text-navy-900">
                  {UNIVERSITY_TYPE_LABELS[university.type]}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Ciudad</dt>
                <dd className="mt-1 text-sm font-semibold text-navy-900">
                  {university.city}
                </dd>
              </div>
            </dl>
          </Card>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-navy-900">
              Programas ofertados ({university.programs.length})
            </h2>

            {university.programs.length === 0 ? (
              <Card>
                <p className="text-sm text-ink-secondary">
                  Esta universidad aún no tiene programas publicados.
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {university.programs.map((program) => (
                  <Card
                    key={program.id}
                    interactive
                    className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-navy-900">
                        {program.title}
                      </h3>
                      <p className="text-sm text-ink-secondary">
                        {PROGRAM_LEVEL_LABELS[program.level]} ·{" "}
                        {MODALITY_LABELS[program.modality]}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
                      <p className="text-sm font-bold text-navy-900">
                        {formatCop(program.costPerSemester)}
                      </p>
                      <Link href={`/programas/${program.id}`}>
                        <Button size="sm">Ver detalles</Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <Card padding="lg" className="space-y-4 lg:sticky lg:top-6">
            <h2 className="text-base font-bold text-navy-900">
              ¿Te interesa estudiar aquí?
            </h2>
            <p className="text-sm text-ink-secondary">
              Explora los programas de {university.name} y envía tu solicitud de
              información directamente desde cada programa.
            </p>
            <Link
              href={`/buscar?q=${encodeURIComponent(university.name)}`}
              className="block"
            >
              <Button fullWidth>Explorar programas</Button>
            </Link>
          </Card>
        </aside>
      </div>
    </section>
  );
}
