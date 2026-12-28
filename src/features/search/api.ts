import { httpClient } from "@/shared/api";
import { env } from "@/shared/config/env";
import { DEFAULT_PROGRAMS_PAGE_SIZE } from "./constants";
import { buildProgramsApiParams, normalizeText, slugifyQuery } from "./filters";
import { CAREER_MOCKS } from "./mocks/careerMocks";
import { PROGRAM_MOCKS } from "./mocks/programMocks";
import type {
  CareerSuggestion,
  CareerSuggestionsResponse,
  ProgramFilters,
  ProgramSummary,
  ProgramsSearchResponse,
} from "./types";

export interface SearchProgramsOptions {
  signal?: AbortSignal;
  useMocks?: boolean;
  fetchImpl?: typeof fetch;
}

export async function searchCareers(
  query: string,
): Promise<CareerSuggestionsResponse> {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    return emptyCareerResponse();
  }

  if (typeof fetch !== "undefined") {
    try {
      const response = await fetch(
        `/api/careers?q=${encodeURIComponent(normalizedQuery)}&page=1&pageSize=20`,
      );

      if (response.ok) {
        return (await response.json()) as CareerSuggestionsResponse;
      }
    } catch {
      // Mientras el endpoint no exista se usan datos simulados.
    }
  }

  const normalizedSearch = normalizeText(normalizedQuery);
  const items = CAREER_MOCKS.filter((career) =>
    normalizeText(career.name).includes(normalizedSearch),
  );

  return {
    items,
    page: 1,
    pageSize: 20,
    totalItems: items.length,
    totalPages: items.length === 0 ? 0 : 1,
  };
}

function filterMockPrograms(filters: ProgramFilters): ProgramsSearchResponse {
  const pageSize = filters.pageSize ?? DEFAULT_PROGRAMS_PAGE_SIZE;
  const requestedPage = filters.page && filters.page > 0 ? filters.page : 1;
  const normalizedQuery = filters.q ? normalizeText(filters.q) : "";
  const careerSlugFromId = filters.careerId
    ? CAREER_MOCKS.find((career) => career.id === filters.careerId)?.slug
    : undefined;
  const normalizedCity = filters.city ? normalizeText(filters.city) : "";

  const filtered = PROGRAM_MOCKS.filter((program) => {
    if (careerSlugFromId && program.careerSlug !== careerSlugFromId) {
      return false;
    }

    if (normalizedQuery) {
      const matchesTitle = normalizeText(program.title).includes(
        normalizedQuery,
      );
      const matchesUniversity = normalizeText(program.university.name).includes(
        normalizedQuery,
      );
      const matchesSlug = program.careerSlug.includes(
        slugifyQuery(normalizedQuery),
      );
      if (!matchesTitle && !matchesUniversity && !matchesSlug) {
        return false;
      }
    }

    if (normalizedCity && normalizeText(program.city) !== normalizedCity) {
      return false;
    }

    if (filters.modality && program.modality !== filters.modality) {
      return false;
    }

    if (filters.type && program.university.type !== filters.type) {
      return false;
    }

    if (filters.level && program.level !== filters.level) {
      return false;
    }

    if (
      filters.maxCost !== undefined &&
      program.costPerSemester > filters.maxCost
    ) {
      return false;
    }

    return true;
  });

  const sorted = sortMockPrograms(filtered, filters.sort);
  const totalItems = sorted.length;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize);
  const page = totalPages === 0 ? 1 : Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: sorted.slice(start, start + pageSize),
    page,
    pageSize,
    totalItems,
    totalPages,
  };
}

function sortMockPrograms(
  items: ProgramSummary[],
  sort: ProgramFilters["sort"],
): ProgramSummary[] {
  const copy = [...items];

  switch (sort) {
    case "cost_asc":
      return copy.sort((a, b) => a.costPerSemester - b.costPerSemester);
    case "cost_desc":
      return copy.sort((a, b) => b.costPerSemester - a.costPerSemester);
    case "duration_asc":
      return copy.sort((a, b) => a.durationSemesters - b.durationSemesters);
    case "relevance":
    default:
      return copy.sort(
        (a, b) =>
          Number(b.university.highQualityAccreditation) -
            Number(a.university.highQualityAccreditation) ||
          a.costPerSemester - b.costPerSemester,
      );
  }
}

/**
 * Busca programas con filtros y paginación usando `GET /api/programs`.
 * Mientras `NEXT_PUBLIC_USE_MOCKS=true` devuelve datos simulados del contrato.
 */
export async function searchPrograms(
  filters: ProgramFilters,
  options: SearchProgramsOptions = {},
): Promise<ProgramsSearchResponse> {
  const shouldUseMocks = options.useMocks ?? env.useMocks;

  if (shouldUseMocks) {
    return filterMockPrograms(filters);
  }

  return httpClient.get<ProgramsSearchResponse>("/api/programs", {
    service: "core",
    params: buildProgramsApiParams(filters),
    signal: options.signal,
    fetchImpl: options.fetchImpl,
  });
}

export function emptyCareerResponse(): CareerSuggestionsResponse {
  return {
    items: [],
    page: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 0,
  };
}

export function getCareerBySlug(slug: string): CareerSuggestion | undefined {
  return CAREER_MOCKS.find((career) => career.slug === slug);
}
