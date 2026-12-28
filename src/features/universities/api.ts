import { httpClient, isApiError } from "@/shared/api";
import { env } from "@/shared/config/env";
import { UNIVERSITY_DETAIL_MOCKS } from "./mocks/universityDetailMocks";
import type { UniversityDetail } from "./types";

export interface UniversityRequestOptions {
  signal?: AbortSignal;
  useMocks?: boolean;
  fetchImpl?: typeof fetch;
}

/**
 * Obtiene el perfil público de una universidad aprobada (`GET /api/universities/{id}`).
 */
export async function getUniversityDetail(
  id: string,
  options: UniversityRequestOptions = {},
): Promise<UniversityDetail | null> {
  const normalizedId = id.trim();
  if (!normalizedId) return null;

  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    return (
      UNIVERSITY_DETAIL_MOCKS.find(
        (university) => university.id === normalizedId,
      ) ?? null
    );
  }

  try {
    return await httpClient.get<UniversityDetail>(
      `/api/universities/${encodeURIComponent(normalizedId)}`,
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
