import Link from "next/link";
import { Badge, Card } from "@/shared/ui";
import { formatCop } from "@/features/search";
import {
  MODALITY_LABELS,
  PROGRAM_LEVEL_LABELS,
  UNIVERSITY_TYPE_LABELS,
} from "@/features/search/constants";
import type { CareerDetail, ProgramDetail } from "../types";
import { ProgramActions } from "./ProgramActions";

export interface ProgramDetailViewProps {
  program: ProgramDetail;
  career?: CareerDetail | null;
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

/**
 * Vista de detalle de programa universitario según 12-diseno-ui.md.
 */
export function ProgramDetailView({ program, career }: ProgramDetailViewProps) {
  const isFreeOrPbm = program.costPerSemester <= 0;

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
        <Link
          href={`/carreras/${program.career.slug}`}
          className="hover:text-navy-900"
        >
          {program.career.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-navy-900">{program.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card padding="lg" className="space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border-subtle bg-navy-900 text-base font-bold text-white"
                aria-hidden="true"
              >
                {getUniversityInitials(program.university.name)}
              </div>

              <div className="min-w-0 space-y-2">
                <Link
                  href={`/universidades/${program.university.id}`}
                  className="text-sm font-medium text-mint-600 hover:underline"
                >
                  {program.university.name}
                </Link>
                <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">
                  {program.title}
                </h1>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="neutral">
                    {UNIVERSITY_TYPE_LABELS[program.university.type]}
                  </Badge>
                  <Badge variant="neutral">
                    {PROGRAM_LEVEL_LABELS[program.level]}
                  </Badge>
                  <Badge variant="neutral">
                    {MODALITY_LABELS[program.modality]}
                  </Badge>
                  {program.university.highQualityAccreditation ? (
                    <Badge variant="mint" dot>
                      Acreditación Alta Calidad
                    </Badge>
                  ) : null}
                </div>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-t border-border-subtle pt-5 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-ink-muted">Duración</dt>
                <dd className="mt-1 text-sm font-bold text-navy-900">
                  {program.durationSemesters} semestres
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Costo / semestre</dt>
                <dd className="mt-1 text-sm font-bold text-navy-900">
                  {formatCop(program.costPerSemester)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Modalidad y jornada</dt>
                <dd className="mt-1 text-sm font-bold text-navy-900">
                  {MODALITY_LABELS[program.modality]} · {program.schedule}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Ciudad / SNIES</dt>
                <dd className="mt-1 text-sm font-bold text-navy-900">
                  {program.city} · {program.sniesCode}
                </dd>
              </div>
            </dl>
          </Card>

          <Card padding="lg" className="space-y-3">
            <h2 className="text-lg font-bold text-navy-900">
              Requisitos de admisión
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {program.admissionRequirements}
            </p>
          </Card>

          {career ? (
            <Card padding="lg" className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-navy-900">
                  Sobre {career.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {career.description}
                </p>
              </div>

              <div className="grid gap-5 border-t border-border-subtle pt-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-bold text-navy-900">
                    Perfil de egreso
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    {career.graduateProfile}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-navy-900">
                    Campo laboral
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    {career.jobField}
                  </p>
                </div>
              </div>
            </Card>
          ) : null}
        </div>

        <aside className="space-y-4">
          <Card padding="lg" className="space-y-5 lg:sticky lg:top-6">
            <div>
              <p className="text-xs text-ink-muted">Inversión por semestre</p>
              <p className="mt-1 text-2xl font-bold text-navy-900">
                {formatCop(program.costPerSemester)}
              </p>
              {!isFreeOrPbm ? (
                <p className="text-xs text-ink-secondary">
                  Valor de referencia en COP
                </p>
              ) : null}
            </div>

            <ProgramActions
              programId={program.id}
              programTitle={program.title}
              universityName={program.university.name}
              curriculumUrl={program.curriculumUrl}
            />

            <div className="border-t border-border-subtle pt-4 text-xs text-ink-secondary">
              <p>
                Ofrecido por{" "}
                <Link
                  href={`/universidades/${program.university.id}`}
                  className="font-semibold text-navy-900 hover:underline"
                >
                  {program.university.name}
                </Link>{" "}
                en {program.university.city}.
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </section>
  );
}
