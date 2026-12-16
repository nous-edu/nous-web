import { NextResponse } from "next/server";
import { ApiError, httpClient, isApiError } from "@/shared/api/httpClient";

/**
 * Convierte errores de ApiError o inesperados en respuestas ProblemDetails uniformes.
 */
export function errorToJsonResponse(error: unknown): NextResponse {
  if (isApiError(error)) {
    const status =
      error.status >= 400 && error.status <= 599 ? error.status : 502;
    return NextResponse.json(
      {
        status,
        type: error.type,
        title: error.title,
        ...(error.detail ? { detail: error.detail } : {}),
        ...(Object.keys(error.fieldErrors).length > 0
          ? {
              errors: Object.fromEntries(
                Object.entries(error.fieldErrors).map(([k, v]) => [k, [v]]),
              ),
            }
          : {}),
      },
      { status },
    );
  }

  if (typeof error === "object" && error !== null) {
    const payload = error as {
      status?: number;
      error?: string;
      type?: string;
      message?: string;
      title?: string;
      detail?: string;
      errors?: Record<string, string[]>;
    };
    const status =
      typeof payload.status === "number" && payload.status >= 400
        ? payload.status
        : 400;
    return NextResponse.json(
      {
        status,
        type: payload.type ?? payload.error ?? `http_${status}`,
        title: payload.message ?? payload.title ?? "Error en la solicitud.",
        ...(payload.detail ? { detail: payload.detail } : {}),
        ...(payload.errors ? { errors: payload.errors } : {}),
      },
      { status },
    );
  }

  const fallback = new ApiError({
    status: 500,
    type: "internal_error",
    title: "Ocurrió un error interno al procesar la solicitud.",
  });
  return NextResponse.json(
    {
      status: fallback.status,
      type: fallback.type,
      title: fallback.title,
    },
    { status: 500 },
  );
}

/**
 * Reenvía una petición JSON de auth al backend o delega en httpClient con normalización de error.
 */
export async function forwardAuthJson<TResponse>(
  path: string,
  body: unknown,
): Promise<TResponse> {
  return httpClient.post<TResponse>(path, body, { direct: true });
}
