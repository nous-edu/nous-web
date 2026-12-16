import type { UserRole } from "../../types/api";
import { getSessionUserFromToken } from "./jwt";

const ROLE_ROUTE_RULES: ReadonlyArray<{
  prefix: string;
  requiredRole: UserRole;
}> = [
  { prefix: "/universidad", requiredRole: "University" },
  { prefix: "/admin", requiredRole: "Admin" },
];

export const ROLE_DEFAULT_ROUTES: Record<UserRole, string> = {
  Student: "/",
  University: "/universidad/dashboard",
  Admin: "/admin/dashboard",
};

export type RouteAccessDecision =
  | { action: "allow" }
  | { action: "redirect"; destination: string; clearCookie: boolean };

/**
 * Evita open redirects aceptando únicamente rutas internas relativas (empiezan con `/` y no `//`).
 */
export function sanitizeRedirectPath(
  rawPath: string | null | undefined,
  fallback = "/",
): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}

/**
 * Determina el rol requerido para acceder a una ruta protegida, o null si es pública.
 */
export function getRequiredRoleForPath(pathname: string): UserRole | null {
  for (const rule of ROLE_ROUTE_RULES) {
    if (pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)) {
      return rule.requiredRole;
    }
  }
  return null;
}

/**
 * Evalúa si una petición puede continuar o debe redirigirse según el rol del JWT.
 */
export function evaluateRouteAccess(
  pathname: string,
  search: string,
  token: string | null | undefined,
): RouteAccessDecision {
  const requiredRole = getRequiredRoleForPath(pathname);
  if (!requiredRole) {
    return { action: "allow" };
  }

  const user = getSessionUserFromToken(token);
  if (!user) {
    const requestedPath = sanitizeRedirectPath(`${pathname}${search}`);
    return {
      action: "redirect",
      destination: `/login?redirect=${encodeURIComponent(requestedPath)}`,
      clearCookie: Boolean(token),
    };
  }

  if (user.role !== requiredRole) {
    return {
      action: "redirect",
      destination: "/",
      clearCookie: false,
    };
  }

  return { action: "allow" };
}
