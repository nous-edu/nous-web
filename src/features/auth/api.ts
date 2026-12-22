import { httpClient, isApiError } from "@/shared/api/httpClient";
import { env } from "@/shared/config/env";
import type { SessionUser } from "@/types/api";
import type {
  AuthRequestOptions,
  AuthSessionResult,
  BackendErrorPayload,
  LoginPayload,
  RegisterStudentPayload,
  RegisterUniversityPayload,
  RegisterUniversityResponse,
} from "./types";
import {
  mockLogin,
  mockRegisterStudent,
  mockRegisterUniversity,
} from "./mocks/authMocks";

/**
 * Error normalizado para respuestas fallidas del backend (ProblemDetails o { error, message }).
 */
export class AuthApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fieldErrors: Record<string, string>;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      fieldErrors?: Record<string, string>;
    } = {},
  ) {
    super(message);
    this.name = "AuthApiError";
    this.status = options.status ?? 400;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors ?? {};
  }
}

function toCamelKey(key: string): string {
  if (!key) return key;
  return key.charAt(0).toLowerCase() + key.slice(1);
}

/**
 * Convierte errores de ApiError, { error, message } o ProblemDetails a AuthApiError.
 */
export function parseAuthBackendError(
  error: unknown,
  fallbackMessage: string,
): AuthApiError {
  if (error instanceof AuthApiError) {
    return error;
  }

  if (isApiError(error)) {
    return new AuthApiError(error.detail ?? error.title ?? fallbackMessage, {
      status: error.status,
      code: error.type,
      fieldErrors: error.fieldErrors,
    });
  }

  if (typeof error === "object" && error !== null) {
    const payload = error as BackendErrorPayload;
    const fieldErrors: Record<string, string> = {};

    if (payload.errors) {
      for (const [rawKey, messages] of Object.entries(payload.errors)) {
        if (messages.length > 0) {
          fieldErrors[toCamelKey(rawKey)] = messages[0];
        }
      }
    }

    const message =
      payload.message ?? payload.detail ?? payload.title ?? fallbackMessage;

    return new AuthApiError(message, {
      status: payload.status,
      code: payload.error,
      fieldErrors,
    });
  }

  if (error instanceof Error) {
    return new AuthApiError(error.message);
  }

  return new AuthApiError(fallbackMessage);
}

/**
 * Inicia sesión con correo y contraseña y guarda el JWT en cookie httpOnly vía BFF.
 */
export async function login(payload: LoginPayload): Promise<AuthSessionResult> {
  try {
    if (env.useMocks) {
      return await mockLogin(payload);
    }
    return await httpClient.post<AuthSessionResult>(
      "/api/auth/login",
      payload,
      { internal: true },
    );
  } catch (error) {
    throw parseAuthBackendError(
      error,
      "No fue posible iniciar sesión. Intenta nuevamente.",
    );
  }
}

/**
 * Registra una nueva cuenta de estudiante y guarda el JWT en cookie httpOnly vía BFF.
 */
export async function registerStudent(
  payload: RegisterStudentPayload,
  _options: AuthRequestOptions = {},
): Promise<AuthSessionResult> {
  try {
    if (env.useMocks) {
      return await mockRegisterStudent(payload, _options);
    }
    return await httpClient.post<AuthSessionResult>(
      "/api/auth/register",
      payload,
      { internal: true },
    );
  } catch (error) {
    throw parseAuthBackendError(
      error,
      "No fue posible completar el registro de estudiante.",
    );
  }
}

/**
 * Registra una nueva universidad (su estado inicial siempre es Pending).
 */
export async function registerUniversity(
  payload: RegisterUniversityPayload,
  _options: AuthRequestOptions = {},
): Promise<RegisterUniversityResponse> {
  try {
    if (env.useMocks) {
      return await mockRegisterUniversity(payload, _options);
    }
    return await httpClient.post<RegisterUniversityResponse>(
      "/api/auth/register-university",
      payload,
      { internal: true },
    );
  } catch (error) {
    throw parseAuthBackendError(
      error,
      "No fue posible registrar la universidad.",
    );
  }
}

/**
 * Cierra la sesión eliminando la cookie httpOnly.
 */
export async function logout(): Promise<void> {
  await httpClient.post<{ ok: boolean }>("/api/auth/logout", undefined, {
    internal: true,
  });
}

/**
 * Consulta el estado de la sesión actual sin exponer el token JWT al cliente.
 */
export async function getCurrentSession(): Promise<{
  authenticated: boolean;
  user: SessionUser | null;
}> {
  return httpClient.get<{ authenticated: boolean; user: SessionUser | null }>(
    "/api/auth/session",
    { internal: true },
  );
}
