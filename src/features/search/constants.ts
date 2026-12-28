import type { SelectOption } from "@/shared/ui";
import type {
  ProgramLevel,
  ProgramModality,
  ProgramSort,
  UniversityType,
} from "./types";

export const DEFAULT_PROGRAMS_PAGE_SIZE = 6;
export const DEFAULT_PROGRAM_SORT: ProgramSort = "relevance";

export const CITY_VALUES = [
  "Medellín",
  "Bogotá",
  "Cali",
  "Barranquilla",
  "Bucaramanga",
] as const;

export const CITY_OPTIONS: SelectOption[] = [
  { label: "Todas las ciudades", value: "" },
  ...CITY_VALUES.map((city) => ({ label: city, value: city })),
];

export const MODALITY_LABELS: Record<ProgramModality, string> = {
  Presencial: "Presencial",
  Virtual: "Virtual",
  Hibrido: "Híbrido",
};

export const MODALITY_OPTIONS: SelectOption[] = [
  { label: "Todas las modalidades", value: "" },
  { label: "Presencial", value: "Presencial" },
  { label: "Virtual", value: "Virtual" },
  { label: "Híbrido", value: "Hibrido" },
];

export const UNIVERSITY_TYPE_LABELS: Record<UniversityType, string> = {
  Publica: "Pública",
  Privada: "Privada",
};

export const UNIVERSITY_TYPE_OPTIONS: SelectOption[] = [
  { label: "Pública o privada", value: "" },
  { label: "Pública", value: "Publica" },
  { label: "Privada", value: "Privada" },
];

export const PROGRAM_LEVEL_LABELS: Record<ProgramLevel, string> = {
  Tecnico: "Técnico",
  Tecnologo: "Tecnólogo",
  Profesional: "Profesional",
};

export const PROGRAM_LEVEL_OPTIONS: SelectOption[] = [
  { label: "Todos los niveles", value: "" },
  { label: "Técnico", value: "Tecnico" },
  { label: "Tecnólogo", value: "Tecnologo" },
  { label: "Profesional", value: "Profesional" },
];

export const MAX_COST_OPTIONS: SelectOption[] = [
  { label: "Sin límite de costo", value: "" },
  { label: "Hasta $2.000.000", value: "2000000" },
  { label: "Hasta $5.000.000", value: "5000000" },
  { label: "Hasta $8.000.000", value: "8000000" },
  { label: "Hasta $12.000.000", value: "12000000" },
  { label: "Hasta $18.000.000", value: "18000000" },
];

export const SORT_OPTIONS: SelectOption[] = [
  { label: "Relevancia", value: "relevance" },
  { label: "Menor costo", value: "cost_asc" },
  { label: "Mayor costo", value: "cost_desc" },
  { label: "Menor duración", value: "duration_asc" },
];
