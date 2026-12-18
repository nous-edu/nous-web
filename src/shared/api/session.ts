import { cookies } from "next/headers";
import { env } from "../config/env";
import type { SessionUser } from "../../types/api";
import { http, type HttpRequestOptions } from "./httpClient";
import {
  getVerifiedSessionUserFromToken,
  getSessionUserFromToken,
  getTokenMaxAgeSeconds,
  SESSION_COOKIE_NAME,
} from "./jwt";
import { serverEnv } from "../config/serverEnv";

export interface SessionCookieOptions {
  httpOnly: true;
  secure: boolean;
  sameSite: "lax";
  path: "/";
  maxAge: number;
}

/**
 * Opciones estandarizadas para la cookie httpOnly del JWT.
 */
export function getSessionCookieOptions(
  token: string,
  expiresAt?: string | Date,
): SessionCookieOptions {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: getTokenMaxAgeSeconds(token, expiresAt),
  };
}

/**
 * Obtiene el JWT almacenado en la cookie httpOnly si existe y sigue vigente.
 */
export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const user =
    env.useMocks && !env.isProduction
      ? getSessionUserFromToken(token)
      : await getVerifiedSessionUserFromToken(token, serverEnv.jwtSecret);
  if (!user) return null;

  return token;
}

/**
 * Obtiene el usuario actual de la sesión a partir de la cookie httpOnly.
 */
export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return env.useMocks && !env.isProduction
    ? getSessionUserFromToken(token)
    : getVerifiedSessionUserFromToken(token, serverEnv.jwtSecret);
}

/**
 * Guarda el JWT en una cookie httpOnly en el servidor.
 */
export async function setSessionToken(
  token: string,
  expiresAt?: string | Date,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    token,
    getSessionCookieOptions(token, expiresAt),
  );
}

/**
 * Elimina la cookie de sesión del servidor.
 */
export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Ejecuta una petición desde Server Components o Route Handlers adjuntando automáticamente el JWT de sesión.
 */
export async function serverHttp<T>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<T> {
  const token =
    options.token !== undefined ? options.token : await getSessionToken();
  return http<T>(path, { ...options, token });
}

export const serverHttpClient = {
  request: serverHttp,
  get: <T>(
    path: string,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => serverHttp<T>(path, { ...options, method: "GET" }),
  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => serverHttp<T>(path, { ...options, method: "POST", body }),
  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => serverHttp<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => serverHttp<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(
    path: string,
    options?: Omit<HttpRequestOptions, "method" | "body">,
  ) => serverHttp<T>(path, { ...options, method: "DELETE" }),
};
