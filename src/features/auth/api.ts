import {
  mockLogin,
  mockRegisterStudent,
  mockRegisterUniversity,
} from "./mocks/authMocks";
import type {
  AuthRequestOptions,
  BackendErrorPayload,
  LoginPayload,
  LoginResponse,
  RegisterStudentPayload,
  RegisterStudentResponse,
  RegisterUniversityPayload,
  RegisterUniversityResponse,
} from "./types";
import {
  sanitizeLoginPayload,
  sanitizeStudentPayload,
  sanitizeUniversityPayload,
} from "./validation";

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
 * Convierte errores en formato { error, message } o ProblemDetails a AuthApiError.
 */
export function parseAuthBackendError(
  error: unknown,
  fallbackMessage: string,
): AuthApiError {
  if (error instanceof AuthApiError) {
    return error;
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
 * Inicia sesión con correo y contraseña.
 * TODO(#6): reemplazar mockLogin por httpClient.post<LoginResponse>("/api/auth/login").
 */
export async function login(payload: LoginPayload): Promise<LoginResponse> {
  try {
    return await mockLogin(sanitizeLoginPayload(payload));
  } catch (error) {
    throw parseAuthBackendError(
      error,
      "No fue posible iniciar sesión. Intenta nuevamente.",
    );
  }
}

/**
 * Registra una nueva cuenta de estudiante con llave de idempotencia.
 * TODO(#6): reemplazar mockRegisterStudent por httpClient.post<RegisterStudentResponse>("/api/auth/register").
 */
export async function registerStudent(
  payload: RegisterStudentPayload,
  options: AuthRequestOptions = {},
): Promise<RegisterStudentResponse> {
  try {
    return await mockRegisterStudent(sanitizeStudentPayload(payload), options);
  } catch (error) {
    throw parseAuthBackendError(
      error,
      "No fue posible completar el registro de estudiante.",
    );
  }
}

/**
 * Registra una nueva universidad (su estado inicial siempre es Pending) con idempotencia.
 * TODO(#6): reemplazar mockRegisterUniversity por httpClient.post<RegisterUniversityResponse>("/api/auth/register-university").
 */
export async function registerUniversity(
  payload: RegisterUniversityPayload,
  options: AuthRequestOptions = {},
): Promise<RegisterUniversityResponse> {
  try {
    return await mockRegisterUniversity(
      sanitizeUniversityPayload(payload),
      options,
    );
  } catch (error) {
    throw parseAuthBackendError(
      error,
      "No fue posible registrar la universidad.",
    );
  }
}
