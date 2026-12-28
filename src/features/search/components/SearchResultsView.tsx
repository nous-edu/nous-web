"use client";

import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { buildProgramsSearchParams, parseProgramFilters } from "../filters";
import { usePrograms } from "../hooks/usePrograms";
import type { ProgramFilters } from "../types";
import { Filters } from "./Filters";
import { ResultsList } from "./ResultsList";

/**
 * Orquesta filtros reflejados en URL, consulta de programas y paginación en `/buscar`.
 */
export function SearchResultsView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const filters = useMemo(
    () => parseProgramFilters(searchParams),
    [searchParams],
  );

  const { data, isLoading, error, retry } = usePrograms(filters);

  const applyFilters = (nextFilters: ProgramFilters) => {
    const params = buildProgramsSearchParams(nextFilters);
    const queryString = params.toString();
    router.replace(queryString ? `/buscar?${queryString}` : "/buscar", {
      scroll: false,
    });
  };

  const handleReset = () => {
    applyFilters({
      q: filters.q,
      careerId: filters.careerId,
      page: 1,
    });
  };

  const handlePageChange = (page: number) => {
    applyFilters({
      ...filters,
      page,
    });
  };

  return (
    <div className="space-y-6">
      <Filters
        filters={filters}
        onChange={applyFilters}
        onReset={handleReset}
      />

      <ResultsList
        data={data}
        isLoading={isLoading}
        error={error}
        query={filters.q}
        onPageChange={handlePageChange}
        onRetry={retry}
        onClearFilters={handleReset}
      />
    </div>
  );
}
