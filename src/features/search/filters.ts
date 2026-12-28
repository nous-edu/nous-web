import type { QueryParams } from "@/shared/api";
import {
  CITY_VALUES,
  DEFAULT_PROGRAMS_PAGE_SIZE,
  DEFAULT_PROGRAM_SORT,
} from "./constants";
import type {
  ProgramFilters,
  ProgramLevel,
  ProgramModality,
  ProgramSort,
  UniversityType,
} from "./types";

const VALID_MODALITIES = new Set<ProgramModality>([
  "Presencial",
  "Virtual",
  "Hibrido",
]);
const VALID_TYPES = new Set<UniversityType>(["Publica", "Privada"]);
const VALID_LEVELS = new Set<ProgramLevel>([
  "Tecnico",
  "Tecnologo",
  "Profesional",
]);
const VALID_SORTS = new Set<ProgramSort>([
  "relevance",
  "cost_asc",
  "cost_desc",
  "duration_asc",
]);

export type RawSearchParams =
  URLSearchParams | Readonly<Record<string, string | string[] | undefined>>;

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .trim();
}

export function slugifyQuery(value: string): string {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function readParam(source: RawSearchParams, key: string): string | undefined {
  if (typeof (source as URLSearchParams).get === "function") {
    const value = (source as URLSearchParams).get(key);
    return value === null ? undefined : value;
  }

  const record = source as Record<string, string | string[] | undefined>;
  const raw = record[key];
  return Array.isArray(raw) ? raw[0] : raw;
}

export function normalizeCity(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  const normalized = normalizeText(trimmed);
  const knownCity = CITY_VALUES.find(
    (city) => normalizeText(city) === normalized,
  );
  return knownCity ?? trimmed;
}

function parseEnum<T extends string>(
  raw: string | undefined,
  validValues: Set<T>,
): T | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  return validValues.has(trimmed as T) ? (trimmed as T) : undefined;
}

function parsePositiveInt(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return undefined;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

/**
 * Convierte query params de la URL en filtros tipados.
 * Acepta `city` (contrato oficial) y `ciudad` (compatibilidad con el buscador de inicio).
 */
export function parseProgramFilters(source: RawSearchParams): ProgramFilters {
  const q = readParam(source, "q")?.trim() || undefined;
  const careerId = readParam(source, "careerId")?.trim() || undefined;
  const city = normalizeCity(
    readParam(source, "city") ?? readParam(source, "ciudad"),
  );
  const modality = parseEnum(readParam(source, "modality"), VALID_MODALITIES);
  const type = parseEnum(readParam(source, "type"), VALID_TYPES);
  const level = parseEnum(readParam(source, "level"), VALID_LEVELS);
  const maxCost = parsePositiveInt(readParam(source, "maxCost"));
  const sort =
    parseEnum(readParam(source, "sort"), VALID_SORTS) ?? DEFAULT_PROGRAM_SORT;
  const page = parsePositiveInt(readParam(source, "page")) ?? 1;

  return {
    ...(q ? { q } : {}),
    ...(careerId ? { careerId } : {}),
    ...(city ? { city } : {}),
    ...(modality ? { modality } : {}),
    ...(type ? { type } : {}),
    ...(level ? { level } : {}),
    ...(maxCost !== undefined ? { maxCost } : {}),
    sort,
    page,
  };
}

/**
 * Construye los query params canónicos para reflejar los filtros en la URL (`/buscar?...`).
 */
export function buildProgramsSearchParams(
  filters: ProgramFilters,
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.careerId?.trim()) params.set("careerId", filters.careerId.trim());
  if (filters.city?.trim()) params.set("city", filters.city.trim());
  if (filters.modality) params.set("modality", filters.modality);
  if (filters.type) params.set("type", filters.type);
  if (filters.level) params.set("level", filters.level);
  if (filters.maxCost !== undefined && filters.maxCost > 0) {
    params.set("maxCost", String(filters.maxCost));
  }
  if (filters.sort && filters.sort !== DEFAULT_PROGRAM_SORT) {
    params.set("sort", filters.sort);
  }
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }

  return params;
}

/**
 * Construye los parámetros para `GET /api/programs` según `api/contratos/programs-search.json`.
 */
export function buildProgramsApiParams(filters: ProgramFilters): QueryParams {
  return {
    q: filters.q?.trim() || undefined,
    careerId: filters.careerId?.trim() || undefined,
    city: filters.city?.trim() || undefined,
    modality: filters.modality,
    type: filters.type,
    level: filters.level,
    maxCost:
      filters.maxCost !== undefined && filters.maxCost > 0
        ? filters.maxCost
        : undefined,
    sort: filters.sort ?? DEFAULT_PROGRAM_SORT,
    page: filters.page && filters.page > 0 ? filters.page : 1,
    pageSize: filters.pageSize ?? DEFAULT_PROGRAMS_PAGE_SIZE,
  };
}

export function countActiveFilters(filters: ProgramFilters): number {
  let count = 0;
  if (filters.city) count += 1;
  if (filters.modality) count += 1;
  if (filters.type) count += 1;
  if (filters.level) count += 1;
  if (filters.maxCost !== undefined) count += 1;
  return count;
}

const COP_FORMATTER = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function formatCop(amount: number): string {
  if (amount <= 0) {
    return "Pública, según PBM";
  }
  return `${COP_FORMATTER.format(amount)}`;
}
