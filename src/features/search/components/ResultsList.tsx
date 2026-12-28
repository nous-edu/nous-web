"use client";

import Link from "next/link";
import { Badge, Button, Card } from "@/shared/ui";
import {
  MODALITY_LABELS,
  PROGRAM_LEVEL_LABELS,
  UNIVERSITY_TYPE_LABELS,
} from "../constants";
import { formatCop } from "../filters";
import type { ProgramSummary, ProgramsSearchResponse } from "../types";

export interface ResultsListProps {
  data: ProgramsSearchResponse | null;
  isLoading: boolean;
  error: string | null;
  query?: string;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onClearFilters: () => void;
}

function getUniversityInitials(name: string): string {
  const words = name
    .replace(/\b(de|del|la|las|los|y|en)\b/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function LoadingSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Cargando programas"
      className="space-y-4"
    >
      <p className="sr-only">Cargando programas...</p>
      {[0, 1, 2].map((index) => (
        <Card key={index} className="animate-pulse space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-slate-200" />
              <div className="space-y-2">
                <div className="h-3.5 w-40 rounded bg-slate-200" />
                <div className="h-5 w-56 rounded bg-slate-200" />
              </div>
            </div>
            <div className="h-6 w-28 rounded bg-slate-200" />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="h-5 w-20 rounded-full bg-slate-100" />
            <div className="h-5 w-24 rounded-full bg-slate-100" />
            <div className="h-5 w-20 rounded-full bg-slate-100" />
          </div>
        </Card>
      ))}
    </div>
  );
}

function ProgramCard({ program }: { program: ProgramSummary }) {
  const isFreeOrPbm = program.costPerSemester <= 0;

  return (
    <Card
      interactive
      className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3.5">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-navy-900 text-xs font-bold text-white"
          aria-hidden="true"
        >
          {getUniversityInitials(program.university.name) || "U"}
        </div>

        <div className="min-w-0 space-y-2">
          <div>
            <p className="text-xs font-medium text-ink-secondary">
              {program.university.name}
            </p>
            <h2 className="text-base font-bold text-navy-900 sm:text-lg">
              {program.title}
            </h2>
          </div>

          <p className="text-sm text-ink-secondary">
            {PROGRAM_LEVEL_LABELS[program.level]} ·{" "}
            {MODALITY_LABELS[program.modality]} · {program.schedule} ·{" "}
            {program.city} · {program.durationSemesters} semestres
          </p>

          <div className="flex flex-wrap gap-1.5">
            <Badge variant="neutral">
              {UNIVERSITY_TYPE_LABELS[program.university.type]}
            </Badge>
            <Badge variant="neutral">{MODALITY_LABELS[program.modality]}</Badge>
            {program.university.highQualityAccreditation ? (
              <Badge variant="mint" dot>
                Acreditación Alta Calidad
              </Badge>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-border-subtle pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <div className="sm:text-right">
          <p className="text-base font-bold text-navy-900">
            {formatCop(program.costPerSemester)}
          </p>
          {!isFreeOrPbm ? (
            <p className="text-xs text-ink-muted">por semestre</p>
          ) : null}
        </div>

        <Link href={`/carreras/${program.careerSlug}`}>
          <Button size="sm">Ver carrera</Button>
        </Link>
      </div>
    </Card>
  );
}

/**
 * Lista de resultados de `GET /api/programs` con estados de carga, vacío, error y paginación.
 */
export function ResultsList({
  data,
  isLoading,
  error,
  query,
  onPageChange,
  onRetry,
  onClearFilters,
}: ResultsListProps) {
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <Card
        role="alert"
        className="flex flex-col items-start gap-3 border-red-200 bg-red-50/50"
      >
        <div>
          <h2 className="text-base font-bold text-navy-900">
            No pudimos cargar los programas
          </h2>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
          Reintentar
        </Button>
      </Card>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <Card className="flex flex-col items-center py-12 text-center">
        <div
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-page text-ink-muted"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-6 w-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
            />
          </svg>
        </div>
        <h2 className="text-base font-bold text-navy-900">
          No encontramos programas con esos filtros
        </h2>
        <p className="mt-1 max-w-md text-sm text-ink-secondary">
          Prueba cambiando la ciudad, la modalidad o aumentando el límite de
          costo por semestre.
        </p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={onClearFilters}
        >
          Limpiar filtros
        </Button>
      </Card>
    );
  }

  const totalLabel =
    data.totalItems === 1
      ? "1 programa encontrado"
      : `${data.totalItems} programas encontrados`;

  const pages = Array.from({ length: data.totalPages }, (_, i) => i + 1);

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-secondary">
        <span className="font-semibold text-navy-900">{totalLabel}</span>
        {query ? ` para "${query}"` : null}
      </p>

      <div className="space-y-3">
        {data.items.map((program) => (
          <ProgramCard key={program.id} program={program} />
        ))}
      </div>

      {data.totalPages > 1 ? (
        <nav
          aria-label="Paginación de resultados"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4"
        >
          <p className="text-xs text-ink-secondary">
            Página {data.page} de {data.totalPages}
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={data.page <= 1}
              onClick={() => onPageChange(data.page - 1)}
            >
              Anterior
            </Button>

            {pages.map((pageNumber) => {
              const isCurrent = pageNumber === data.page;
              return (
                <Button
                  key={pageNumber}
                  type="button"
                  variant={isCurrent ? "primary" : "ghost"}
                  size="sm"
                  aria-current={isCurrent ? "page" : undefined}
                  aria-label={`Página ${pageNumber}`}
                  onClick={() => onPageChange(pageNumber)}
                  className="min-w-9 px-2.5"
                >
                  {pageNumber}
                </Button>
              );
            })}

            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={data.page >= data.totalPages}
              onClick={() => onPageChange(data.page + 1)}
            >
              Siguiente
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
