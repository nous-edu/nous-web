import type { PagedResult } from "@/types/api";

export interface CareerSuggestion {
  id: string;
  name: string;
  slug: string;
  knowledgeArea: string;
  riasecCodes: string;
  programsCount: number;
}

export type CareerSuggestionsResponse = PagedResult<CareerSuggestion>;

export type ProgramModality = "Presencial" | "Virtual" | "Hibrido";

export type UniversityType = "Publica" | "Privada";

export type ProgramLevel = "Tecnico" | "Tecnologo" | "Profesional";

export type ProgramSort =
  "relevance" | "cost_asc" | "cost_desc" | "duration_asc";

export interface ProgramUniversitySummary {
  id: string;
  name: string;
  type: UniversityType;
  logoUrl: string | null;
  highQualityAccreditation: boolean;
}

export interface ProgramSummary {
  id: string;
  title: string;
  careerSlug: string;
  level: ProgramLevel;
  modality: ProgramModality;
  schedule: string;
  city: string;
  durationSemesters: number;
  costPerSemester: number;
  university: ProgramUniversitySummary;
}

export type ProgramsSearchResponse = PagedResult<ProgramSummary>;

export interface ProgramFilters {
  q?: string;
  careerId?: string;
  city?: string;
  modality?: ProgramModality;
  type?: UniversityType;
  level?: ProgramLevel;
  maxCost?: number;
  sort?: ProgramSort;
  page?: number;
  pageSize?: number;
}
