import { CAREER_MOCKS } from "./mocks/careerMocks";
import type { CareerSuggestion, CareerSuggestionsResponse } from "./types";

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

  const normalizedSearch = normalizedQuery
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
  const items = CAREER_MOCKS.filter((career) => {
    const normalizedName = career.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es");
    return normalizedName.includes(normalizedSearch);
  });

  return {
    items,
    page: 1,
    pageSize: 20,
    totalItems: items.length,
    totalPages: items.length === 0 ? 0 : 1,
  };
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
