import { httpClient } from "@/shared/api";
import { env } from "@/shared/config/env";
import {
  buildMockTestAttempt,
  getMockTestAttempts,
  saveMockTestAttempt,
  TEST_QUESTION_MOCKS,
} from "./mocks/testMocks";
import type {
  SubmitTestAttemptPayload,
  TestAttemptResponse,
  TestQuestion,
} from "./types";

export interface VocationalTestRequestOptions {
  signal?: AbortSignal;
  useMocks?: boolean;
  fetchImpl?: typeof fetch;
}

/**
 * Obtiene las 36 preguntas RIASEC (`GET /api/test/questions`, público).
 */
export async function getTestQuestions(
  options: VocationalTestRequestOptions = {},
): Promise<TestQuestion[]> {
  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    return TEST_QUESTION_MOCKS;
  }

  return httpClient.get<TestQuestion[]>("/api/test/questions", {
    service: "recommender",
    signal: options.signal,
    fetchImpl: options.fetchImpl,
  });
}

/**
 * Envía las respuestas del estudiante (`POST /api/test/attempts`, rol Student).
 */
export async function submitTestAttempt(
  payload: SubmitTestAttemptPayload,
  options: VocationalTestRequestOptions = {},
): Promise<TestAttemptResponse> {
  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    const attempt = buildMockTestAttempt(payload.answers);
    saveMockTestAttempt(attempt);
    return attempt;
  }

  return httpClient.post<TestAttemptResponse>("/api/test/attempts", payload, {
    service: "recommender",
    signal: options.signal,
    fetchImpl: options.fetchImpl,
  });
}

/**
 * Obtiene el historial de intentos del estudiante (`GET /api/test/attempts/me`).
 */
export async function getMyTestAttempts(
  options: VocationalTestRequestOptions = {},
): Promise<TestAttemptResponse[]> {
  const shouldUseMocks = options.useMocks ?? env.useMocks;
  if (shouldUseMocks) {
    return getMockTestAttempts();
  }

  return httpClient.get<TestAttemptResponse[]>("/api/test/attempts/me", {
    service: "recommender",
    signal: options.signal,
    fetchImpl: options.fetchImpl,
  });
}
