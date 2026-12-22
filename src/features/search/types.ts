export interface CareerSuggestion {
  id: string;
  name: string;
  slug: string;
  knowledgeArea: string;
  riasecCodes: string;
  programsCount: number;
}

export interface CareerSuggestionsResponse {
  items: CareerSuggestion[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
