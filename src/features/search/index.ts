export { SearchBox } from "./components/SearchBox";
export { Filters, type FiltersProps } from "./components/Filters";
export { ResultsList, type ResultsListProps } from "./components/ResultsList";
export { SearchResultsView } from "./components/SearchResultsView";
export { searchCareers, searchPrograms, getCareerBySlug } from "./api";
export { useCareerSuggestions } from "./hooks/useCareerSuggestions";
export { usePrograms } from "./hooks/usePrograms";
export {
  buildProgramsApiParams,
  buildProgramsSearchParams,
  countActiveFilters,
  formatCop,
  parseProgramFilters,
  slugifyQuery,
} from "./filters";
export type {
  CareerSuggestion,
  CareerSuggestionsResponse,
  ProgramFilters,
  ProgramLevel,
  ProgramModality,
  ProgramSort,
  ProgramsSearchResponse,
  ProgramSummary,
  ProgramUniversitySummary,
  UniversityType,
} from "./types";
