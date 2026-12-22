import type { ServiceTarget } from "../../types/api";

function normalizeBaseUrl(url: string | undefined, fallback: string): string {
  const value = (url ?? fallback).trim() || fallback;
  return value.replace(/\/+$/, "");
}

/**
 * Único punto de lectura de variables de entorno en nous-web.
 */
export const env = {
  apiUrl: normalizeBaseUrl(
    process.env.NEXT_PUBLIC_API_URL,
    "http://localhost:5080",
  ),
  recommenderUrl: normalizeBaseUrl(
    process.env.NEXT_PUBLIC_RECOMMENDER_URL,
    "http://localhost:8081",
  ),
  notificationsUrl: normalizeBaseUrl(
    process.env.NEXT_PUBLIC_NOTIFICATIONS_URL,
    "http://localhost:3001",
  ),
  useMocks: process.env.NEXT_PUBLIC_USE_MOCKS === "true",
  isProduction: process.env.NODE_ENV === "production",
} as const;

export function getServiceBaseUrl(service: ServiceTarget = "core"): string {
  switch (service) {
    case "core":
      return env.apiUrl;
    case "recommender":
      return env.recommenderUrl;
    case "notifications":
      return env.notificationsUrl;
  }
}
