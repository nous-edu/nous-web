import { httpClient, isApiError } from "@/shared/api";
import { env } from "@/shared/config/env";
import {
  addMockFavorite,
  buildMockInfoRequest,
  CAREER_DETAIL_MOCKS,
  getMockFavoriteIds,
  PROGRAM_DETAIL_MOCKS,
  removeMockFavorite,
} from "./mocks/programDetailMocks";
import type {
  CareerDetail,
  InfoRequestPayload,
  InfoRequestResponse,
  ProgramDetail,
} from "./types";

export interface CatalogRequestOptions {
  signal?: AbortSignal;
  useMocks?: boolean;
  fetchImpl?: typeof fetch;
}

/**
 * Obtiene el detalle de una carrera por slug (`GET /api/careers/{slug}`).
 */
export async function getCareerDetail(
  slug: string,
  options: CatalogRequestOptions = {},
): Promise<CareerDetail | null> {
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) return null;

  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    return (
      CAREER_DETAIL_MOCKS.find((career) => career.slug === normalizedSlug) ??
      null
    );
  }

  try {
    return await httpClient.get<CareerDetail>(
      `/api/careers/${encodeURIComponent(normalizedSlug)}`,
      {
        service: "core",
        signal: options.signal,
        fetchImpl: options.fetchImpl,
      },
    );
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      return null;
    }
    throw error;
  }
}

/**
 * Obtiene el detalle de un programa (`GET /api/programs/{id}`).
 */
export async function getProgramDetail(
  id: string,
  options: CatalogRequestOptions = {},
): Promise<ProgramDetail | null> {
  const normalizedId = id.trim();
  if (!normalizedId) return null;

  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    return (
      PROGRAM_DETAIL_MOCKS.find((program) => program.id === normalizedId) ??
      null
    );
  }

  try {
    return await httpClient.get<ProgramDetail>(
      `/api/programs/${encodeURIComponent(normalizedId)}`,
      {
        service: "core",
        signal: options.signal,
        fetchImpl: options.fetchImpl,
      },
    );
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      return null;
    }
    throw error;
  }
}

/**
 * Envía una solicitud de información de estudiante a universidad (`POST /api/programs/{id}/info-requests`).
 */
export async function submitInfoRequest(
  programId: string,
  payload: InfoRequestPayload,
  options: CatalogRequestOptions = {},
): Promise<InfoRequestResponse> {
  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    return buildMockInfoRequest(programId, payload);
  }

  return httpClient.post<InfoRequestResponse>(
    `/api/programs/${encodeURIComponent(programId)}/info-requests`,
    {
      message: payload.message.trim(),
      phone: payload.phone.trim(),
    },
    {
      service: "core",
      signal: options.signal,
      fetchImpl: options.fetchImpl,
    },
  );
}

type RawFavoritesResponse = Array<string | { programId: string }>;

/**
 * Lista los IDs de programas favoritos del estudiante autenticado (`GET /api/me/favorites`).
 */
export async function getFavoriteProgramIds(
  options: CatalogRequestOptions = {},
): Promise<string[]> {
  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    return getMockFavoriteIds();
  }

  const response = await httpClient.get<RawFavoritesResponse>(
    "/api/me/favorites",
    {
      service: "core",
      signal: options.signal,
      fetchImpl: options.fetchImpl,
    },
  );

  return response.map((entry) =>
    typeof entry === "string" ? entry : entry.programId,
  );
}

/**
 * Guarda un programa en favoritos (`POST /api/me/favorites`).
 */
export async function addFavoriteProgram(
  programId: string,
  options: CatalogRequestOptions = {},
): Promise<void> {
  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    addMockFavorite(programId);
    return;
  }

  await httpClient.post(
    "/api/me/favorites",
    { programId },
    {
      service: "core",
      signal: options.signal,
      fetchImpl: options.fetchImpl,
    },
  );
}

/**
 * Elimina un programa de favoritos (`DELETE /api/me/favorites/{programId}`).
 */
export async function removeFavoriteProgram(
  programId: string,
  options: CatalogRequestOptions = {},
): Promise<void> {
  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    removeMockFavorite(programId);
    return;
  }

  await httpClient.delete(
    `/api/me/favorites/${encodeURIComponent(programId)}`,
    {
      service: "core",
      signal: options.signal,
      fetchImpl: options.fetchImpl,
    },
  );
}
