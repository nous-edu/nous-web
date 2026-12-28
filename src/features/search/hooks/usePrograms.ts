"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { isApiError } from "@/shared/api";
import { searchPrograms } from "../api";
import { buildProgramsSearchParams, parseProgramFilters } from "../filters";
import type { ProgramFilters, ProgramsSearchResponse } from "../types";

export interface UseProgramsResult {
  data: ProgramsSearchResponse | null;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

/**
 * Consulta `GET /api/programs` reactivamente cuando cambian los filtros o la página.
 */
export function usePrograms(filters: ProgramFilters): UseProgramsResult {
  const filtersKey = useMemo(
    () => buildProgramsSearchParams(filters).toString(),
    [filters],
  );
  const stableFilters = useMemo(
    () => parseProgramFilters(new URLSearchParams(filtersKey)),
    [filtersKey],
  );

  const [data, setData] = useState<ProgramsSearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadPrograms() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await searchPrograms(stableFilters, {
          signal: controller.signal,
        });
        if (!active) return;
        setData(result);
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        const message = isApiError(err)
          ? err.message
          : "No fue posible cargar los programas. Intenta nuevamente.";
        setError(message);
        setData(null);
      } finally {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadPrograms();

    return () => {
      active = false;
      controller.abort();
    };
  }, [stableFilters, retryCount]);

  return { data, isLoading, error, retry };
}
