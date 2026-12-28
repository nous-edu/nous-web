"use client";

import { FormEvent, useState } from "react";
import { Badge, Button, Card, Input, Select } from "@/shared/ui";
import {
  CITY_OPTIONS,
  DEFAULT_PROGRAM_SORT,
  MAX_COST_OPTIONS,
  MODALITY_LABELS,
  MODALITY_OPTIONS,
  PROGRAM_LEVEL_LABELS,
  PROGRAM_LEVEL_OPTIONS,
  SORT_OPTIONS,
  UNIVERSITY_TYPE_LABELS,
  UNIVERSITY_TYPE_OPTIONS,
} from "../constants";
import { countActiveFilters, formatCop } from "../filters";
import type {
  ProgramFilters,
  ProgramLevel,
  ProgramModality,
  ProgramSort,
  UniversityType,
} from "../types";

export interface FiltersProps {
  filters: ProgramFilters;
  onChange: (nextFilters: ProgramFilters) => void;
  onReset: () => void;
}

interface FilterChip {
  key: keyof ProgramFilters;
  label: string;
}

function buildActiveChips(filters: ProgramFilters): FilterChip[] {
  const chips: FilterChip[] = [];

  if (filters.city) {
    chips.push({ key: "city", label: `Ciudad: ${filters.city}` });
  }
  if (filters.modality) {
    chips.push({
      key: "modality",
      label: `Modalidad: ${MODALITY_LABELS[filters.modality]}`,
    });
  }
  if (filters.type) {
    chips.push({
      key: "type",
      label: `Tipo: ${UNIVERSITY_TYPE_LABELS[filters.type]}`,
    });
  }
  if (filters.level) {
    chips.push({
      key: "level",
      label: `Nivel: ${PROGRAM_LEVEL_LABELS[filters.level]}`,
    });
  }
  if (filters.maxCost !== undefined) {
    chips.push({
      key: "maxCost",
      label: `Hasta ${formatCop(filters.maxCost)}`,
    });
  }

  return chips;
}

/**
 * Barra de búsqueda y filtros de programas sincronizados con la URL.
 */
export function Filters({ filters, onChange, onReset }: FiltersProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCount = countActiveFilters(filters);
  const activeChips = buildActiveChips(filters);

  const updateFilter = (patch: Partial<ProgramFilters>) => {
    onChange({
      ...filters,
      ...patch,
      page: 1,
    });
  };

  const removeChip = (key: keyof ProgramFilters) => {
    updateFilter({ [key]: undefined });
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const rawQuery = formData.get("q");
    const nextQuery = typeof rawQuery === "string" ? rawQuery.trim() : "";
    updateFilter({ q: nextQuery || undefined });
  };

  return (
    <Card padding="md" className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <form
          key={filters.q ?? ""}
          onSubmit={handleSearchSubmit}
          role="search"
          className="flex flex-1 flex-col gap-2.5 sm:flex-row"
        >
          <Input
            name="q"
            defaultValue={filters.q ?? ""}
            placeholder="Buscar programa o universidad..."
            aria-label="Buscar programa o universidad"
            leftIcon={
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                  clipRule="evenodd"
                />
              </svg>
            }
          />
          <Button type="submit" className="shrink-0 px-5">
            Buscar
          </Button>
        </form>

        <div className="flex items-center gap-2 lg:w-56">
          <Select
            name="sort"
            label="Ordenar por"
            aria-label="Ordenar resultados"
            value={filters.sort ?? DEFAULT_PROGRAM_SORT}
            onChange={(event) =>
              updateFilter({ sort: event.target.value as ProgramSort })
            }
            options={SORT_OPTIONS}
          />

          <Button
            type="button"
            variant="secondary"
            className="mt-5 shrink-0 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="program-filters-panel"
            onClick={() => setMobileOpen((current) => !current)}
          >
            <svg
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M2.628 1.601C5.028 1.206 7.49 1 10 1s4.973.206 7.372.601a.75.75 0 01.628.74v2.288a2.25 2.25 0 01-.659 1.59l-4.682 4.683a2.25 2.25 0 00-.659 1.59v3.037c0 .684-.31 1.33-.844 1.757l-1.937 1.55A.75.75 0 018 18.25v-5.757a2.25 2.25 0 00-.659-1.591L2.659 6.22A2.25 2.25 0 012 4.629V2.34a.75.75 0 01.628-.74z"
                clipRule="evenodd"
              />
            </svg>
            Filtros
            {activeCount > 0 ? (
              <Badge variant="mint" className="px-1.5 py-0 text-[11px]">
                {activeCount}
              </Badge>
            ) : null}
          </Button>
        </div>
      </div>

      <div
        id="program-filters-panel"
        className={`${mobileOpen ? "grid" : "hidden"} grid-cols-1 gap-3 border-t border-border-subtle pt-4 sm:grid-cols-2 lg:grid lg:grid-cols-5`}
      >
        <Select
          name="city"
          label="Ciudad"
          value={filters.city ?? ""}
          onChange={(event) =>
            updateFilter({ city: event.target.value || undefined })
          }
          options={CITY_OPTIONS}
        />

        <Select
          name="modality"
          label="Modalidad"
          value={filters.modality ?? ""}
          onChange={(event) =>
            updateFilter({
              modality: (event.target.value || undefined) as
                ProgramModality | undefined,
            })
          }
          options={MODALITY_OPTIONS}
        />

        <Select
          name="type"
          label="Tipo de universidad"
          value={filters.type ?? ""}
          onChange={(event) =>
            updateFilter({
              type: (event.target.value || undefined) as
                UniversityType | undefined,
            })
          }
          options={UNIVERSITY_TYPE_OPTIONS}
        />

        <Select
          name="level"
          label="Nivel"
          value={filters.level ?? ""}
          onChange={(event) =>
            updateFilter({
              level: (event.target.value || undefined) as
                ProgramLevel | undefined,
            })
          }
          options={PROGRAM_LEVEL_OPTIONS}
        />

        <Select
          name="maxCost"
          label="Costo máximo / semestre"
          value={filters.maxCost !== undefined ? String(filters.maxCost) : ""}
          onChange={(event) =>
            updateFilter({
              maxCost: event.target.value
                ? Number.parseInt(event.target.value, 10)
                : undefined,
            })
          }
          options={MAX_COST_OPTIONS}
        />
      </div>

      {activeChips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => removeChip(chip.key)}
              aria-label={`Quitar filtro ${chip.label}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-mint-100 bg-mint-50 px-3 py-1 text-xs font-medium text-navy-900 transition-colors hover:bg-mint-100"
            >
              <span>{chip.label}</span>
              <svg
                viewBox="0 0 16 16"
                fill="currentColor"
                className="h-3.5 w-3.5 text-ink-secondary"
                aria-hidden="true"
              >
                <path d="M5.28 4.22a.75.75 0 00-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 101.06 1.06L8 9.06l2.72 2.72a.75.75 0 101.06-1.06L9.06 8l2.72-2.72a.75.75 0 00-1.06-1.06L8 6.94 5.28 4.22z" />
              </svg>
            </button>
          ))}

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-7 px-2.5 text-xs"
          >
            Limpiar filtros
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
