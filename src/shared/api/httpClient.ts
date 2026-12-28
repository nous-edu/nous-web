import { getServiceBaseUrl } from "../config/env";
import type { ProblemDetails, ServiceTarget } from "../../types/api";

const DEFAULT_TIMEOUT_MS = 15_000;

const STATUS_FALLBACK_TITLES: Record<number, string> = {
  400: "Los datos enviados no son válidos.",
  401: "Inicia sesión para continuar.",
  403: "No tienes permiso para realizar esta acción.",
  404: "El recurso solicitado no existe.",
  409: "Ya existe un registro con estos datos.",
  422: "No fue posible procesar la solicitud por una regla de negocio.",
  500: "Ocurrió un error interno en el servidor. Intenta nuevamente.",
};

function toCamelKey(key: string): string {
  if (!key) return key;
  return key.charAt(0).toLowerCase() + key.slice(1);
}

/**
 * Error unificado para todas las llamadas HTTP de nous-web.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly type: string;
  readonly title: string;
  readonly detail?: string;
  readonly fieldErrors: Record<string, string>;
  readonly raw?: unknown;

  constructor(options: {
    status: number;
    type: string;
    title: string;
    detail?: string;
    fieldErrors?: Record<string, string>;
    raw?: unknown;
  }) {
    super(options.detail ?? options.title);
    this.name = "ApiError";
    this.status = options.status;
    this.type = options.type;
    this.title = options.title;
    this.detail = options.detail;
    this.fieldErrors = options.fieldErrors ?? {};
    this.raw = options.raw;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Convierte respuestas ProblemDetails o { error, message } en ApiError.
 */
export function parseApiError(
  payload: unknown,
  status: number,
  fallbackTitle?: string,
): ApiError {
  const defaultTitle =
    fallbackTitle ??
    STATUS_FALLBACK_TITLES[status] ??
    "No fue posible completar la solicitud. Intenta nuevamente.";

  if (typeof payload === "object" && payload !== null) {
    const data = payload as ProblemDetails;
    const fieldErrors: Record<string, string> = {};

    if (data.errors && typeof data.errors === "object") {
      for (const [rawKey, messages] of Object.entries(data.errors)) {
        if (Array.isArray(messages) && messages.length > 0) {
          fieldErrors[toCamelKey(rawKey)] = String(messages[0]);
        }
      }
    }

    const title = data.message ?? data.title ?? defaultTitle;
    const detail = data.detail;
    const type = data.type ?? data.error ?? `http_${status || "error"}`;

    return new ApiError({
      status: data.status ?? status,
      type,
      title,
      detail,
      fieldErrors,
      raw: payload,
    });
  }

  if (typeof payload === "string" && payload.trim().length > 0) {
    return new ApiError({
      status,
      type: `http_${status || "error"}`,
      title: payload.trim(),
      raw: payload,
    });
  }

  return new ApiError({
    status,
    type: `http_${status || "error"}`,
    title: defaultTitle,
    raw: payload,
  });
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export interface HttpRequestOptions {
  method?: HttpMethod;
  service?: ServiceTarget;
  baseUrl?: string;
  /**
   * Cuando es true, llama directamente a rutas internas de Next.js (/api/...).
   */
  internal?: boolean;
  /**
   * En el navegador, enruta por defecto mediante /api/proxy/<service> para adjuntar la cookie httpOnly.
   */
  direct?: boolean;
  params?: QueryParams;
  body?: unknown;
  token?: string | null;
  headers?: HeadersInit;
  signal?: AbortSignal;
  cache?: RequestCache;
  credentials?: RequestCredentials;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

function normalizePath(path: string): string {
  return path.startsWith("/") ? path : `/${path}`;
}

function appendQueryParams(url: string, params?: QueryParams): string {
  if (!params) return url;

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  if (!query) return url;
  return url.includes("?") ? `${url}&${query}` : `${url}?${query}`;
}

export function buildRequestUrl(
  path: string,
  options: Pick<
    HttpRequestOptions,
    "service" | "baseUrl" | "internal" | "direct" | "params"
  > = {},
): string {
  const normalizedPath = normalizePath(path);
  const service = options.service ?? "core";
  const isBrowser = typeof window !== "undefined";

  let base: string;
  if (options.internal) {
    base = "";
  } else if (options.baseUrl) {
    base = options.baseUrl.replace(/\/+$/, "");
  } else if (isBrowser && !options.direct) {
    base = `/api/proxy/${service}`;
  } else {
    base = getServiceBaseUrl(service);
  }

  return appendQueryParams(`${base}${normalizedPath}`, options.params);
}

function isBodySerializableAsJson(body: unknown): boolean {
  if (body === undefined || body === null) return false;
  if (typeof body === "string") return false;
  if (typeof FormData !== "undefined" && body instanceof FormData) return false;
  if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams)
    return false;
  if (typeof Blob !== "undefined" && body instanceof Blob) return false;
  return true;
}

async function readResponsePayload(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const rawText = await response.text();
  if (!rawText) {
    return undefined;
  }

  if (
    contentType.includes("application/json") ||
    contentType.includes("application/problem+json")
  ) {
    try {
      return JSON.parse(rawText) as unknown;
    } catch {
      return rawText;
    }
  }

  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    return rawText;
  }
}

/**
 * Único punto de ejecución de `fetch` en nous-web.
 * Resuelve URL base, adjunta `Authorization: Bearer <token>` y normaliza errores.
 */
export async function http<TResponse>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<TResponse> {
  const method = options.method ?? "GET";
  const url = buildRequestUrl(path, options);
  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const headers = new Headers(options.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const trimmedToken = options.token?.trim();
  if (trimmedToken) {
    headers.set("Authorization", `Bearer ${trimmedToken}`);
  }

  let bodyInit: BodyInit | undefined;
  if (options.body !== undefined && options.body !== null) {
    if (isBodySerializableAsJson(options.body)) {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      bodyInit = JSON.stringify(options.body);
    } else {
      bodyInit = options.body as BodyInit;
    }
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId =
    timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : undefined;

  const onCallerAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener("abort", onCallerAbort, { once: true });
    }
  }

  try {
    const response = await fetchFn(url, {
      method,
      headers,
      body: bodyInit,
      cache: options.cache,
      credentials:
        options.credentials ?? (options.internal ? "same-origin" : undefined),
      signal: controller.signal,
    });

    const payload = await readResponsePayload(response);

    if (!response.ok) {
      throw parseApiError(payload, response.status);
    }

    return payload as TResponse;
  } catch (error) {
    if (isApiError(error)) {
      throw error;
    }

    if (timedOut) {
      throw new ApiError({
        status: 408,
        type: "request_timeout",
        title: "La solicitud tardó demasiado. Intenta nuevamente.",
        raw: error,
      });
    }

    throw new ApiError({
      status: 0,
      type: "network_error",
      title: "No fue posible conectar con el servidor. Verifica tu conexión.",
      raw: error,
    });
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
    if (options.signal) {
      options.signal.removeEventListener("abort", onCallerAbort);
    }
  }
}

export const httpClient = {
  request: http,
  get: <T>(
    path: string,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => http<T>(path, { ...options, method: "GET" }),
  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => http<T>(path, { ...options, method: "POST", body }),
  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => http<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => http<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(
    path: string,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => http<T>(path, { ...options, method: "DELETE" }),
};

export interface ForwardHttpOptions {
  service: ServiceTarget;
  path: string;
  method: string;
  headers: Headers;
  body?: ArrayBuffer;
  token?: string | null;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/**
 * Reenvía una petición HTTP al servicio backend conservando estado, headers y cuerpo.
 * Mantiene `httpClient.ts` como único punto del proyecto que invoca `fetch`.
 */
export async function forwardHttp(
  options: ForwardHttpOptions,
): Promise<Response> {
  const url = buildRequestUrl(options.path, {
    service: options.service,
    direct: true,
  });
  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const headers = new Headers(options.headers);
  headers.delete("host");
  headers.delete("cookie");
  headers.delete("content-length");

  const trimmedToken = options.token?.trim();
  if (trimmedToken) {
    headers.set("Authorization", `Bearer ${trimmedToken}`);
  } else {
    headers.delete("Authorization");
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId =
    timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : undefined;

  try {
    return await fetchFn(url, {
      method: options.method,
      headers,
      body:
        options.body && options.body.byteLength > 0 ? options.body : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    if (timedOut) {
      throw new ApiError({
        status: 408,
        type: "request_timeout",
        title: "La solicitud tardó demasiado. Intenta nuevamente.",
        raw: error,
      });
    }
    throw new ApiError({
      status: 0,
      type: "network_error",
      title: "No fue posible conectar con el servidor. Verifica tu conexión.",
      raw: error,
    });
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}
