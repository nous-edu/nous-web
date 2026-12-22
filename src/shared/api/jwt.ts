import { jwtVerify } from "jose";
import type { SessionUser, UserRole } from "../../types/api";

export const SESSION_COOKIE_NAME = "nous_session";
export const DEFAULT_SESSION_TTL_SECONDS = 8 * 60 * 60;

const VALID_ROLES: ReadonlySet<UserRole> = new Set([
  "Student",
  "University",
  "Admin",
]);

const CLAIM_SUB_ALIASES = [
  "sub",
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier",
] as const;

const CLAIM_EMAIL_ALIASES = [
  "email",
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",
] as const;

const CLAIM_ROLE_ALIASES = [
  "role",
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
] as const;

const CLAIM_NAME_ALIASES = [
  "fullName",
  "name",
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name",
] as const;

export type JwtClaims = Record<string, unknown> & {
  exp?: number;
  iat?: number;
  iss?: string;
  sub?: string;
  email?: string;
  role?: string;
  fullName?: string;
  city?: string;
};

function decodeBase64Url(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + "=".repeat(paddingLength);

  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function readStringClaim(
  claims: JwtClaims,
  keys: readonly string[],
): string | null {
  for (const key of keys) {
    const value = claims[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return null;
}

function readRoleClaim(claims: JwtClaims): UserRole | null {
  for (const key of CLAIM_ROLE_ALIASES) {
    const value = claims[key];
    if (typeof value === "string" && VALID_ROLES.has(value as UserRole)) {
      return value as UserRole;
    }
    if (Array.isArray(value)) {
      const matched = value.find(
        (item): item is UserRole =>
          typeof item === "string" && VALID_ROLES.has(item as UserRole),
      );
      if (matched) return matched;
    }
  }
  return null;
}

/**
 * Decodifica el payload JSON de un JWT sin verificar firma criptográfica
 * (la firma HS256 la validan los servicios backend con JWT_SECRET).
 */
export function decodeJwtPayload(token: string): JwtClaims | null {
  if (!token || typeof token !== "string") {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => part.length === 0)) {
    return null;
  }

  try {
    const json = decodeBase64Url(parts[1]);
    const parsed: unknown = JSON.parse(json);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return null;
    }
    return parsed as JwtClaims;
  } catch {
    return null;
  }
}

export async function verifyJwtPayload(
  token: string,
  jwtSecret: string,
): Promise<JwtClaims | null> {
  if (!token || !jwtSecret) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(jwtSecret),
      { algorithms: ["HS256"], issuer: "nous-api-core" },
    );
    return payload as JwtClaims;
  } catch {
    return null;
  }
}

function getSessionUserFromClaims(claims: JwtClaims): SessionUser | null {
  const id = readStringClaim(claims, CLAIM_SUB_ALIASES);
  const email = readStringClaim(claims, CLAIM_EMAIL_ALIASES);
  const role = readRoleClaim(claims);

  if (!id || !email || !role) {
    return null;
  }

  const fullName = readStringClaim(claims, CLAIM_NAME_ALIASES) ?? email;
  const city = typeof claims.city === "string" ? claims.city : undefined;

  return {
    id,
    email,
    fullName,
    role,
    ...(city ? { city } : {}),
  };
}

export async function getVerifiedSessionUserFromToken(
  token: string | null | undefined,
  jwtSecret: string | null | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<SessionUser | null> {
  if (!token || !jwtSecret) {
    return null;
  }

  const claims = await verifyJwtPayload(token, jwtSecret);
  if (!claims || isTokenExpired(claims, nowSeconds)) {
    return null;
  }

  return getSessionUserFromClaims(claims);
}

/**
 * Verifica si el token JWT está vencido (o carece de claim `exp` numérico).
 */
export function isTokenExpired(
  claims: JwtClaims,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  if (typeof claims.exp !== "number" || !Number.isFinite(claims.exp)) {
    return true;
  }
  return claims.exp <= nowSeconds;
}

/**
 * Extrae el usuario autenticado desde un JWT válido y vigente.
 */
export function getSessionUserFromToken(
  token: string | null | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
): SessionUser | null {
  if (!token) return null;

  const claims = decodeJwtPayload(token);
  if (!claims || isTokenExpired(claims, nowSeconds)) {
    return null;
  }

  const id = readStringClaim(claims, CLAIM_SUB_ALIASES);
  const email = readStringClaim(claims, CLAIM_EMAIL_ALIASES);
  const role = readRoleClaim(claims);

  if (!id || !email || !role) {
    return null;
  }

  const fullName = readStringClaim(claims, CLAIM_NAME_ALIASES) ?? email;
  const city = typeof claims.city === "string" ? claims.city : undefined;

  return {
    id,
    email,
    fullName,
    role,
    ...(city ? { city } : {}),
  };
}

/**
 * Calcula el `maxAge` en segundos para la cookie de sesión a partir de `expiresAt` o `exp`.
 */
export function getTokenMaxAgeSeconds(
  token: string,
  expiresAt?: string | Date,
  nowMs = Date.now(),
): number {
  if (expiresAt !== undefined) {
    const expiresMs =
      expiresAt instanceof Date ? expiresAt.getTime() : Date.parse(expiresAt);
    if (Number.isFinite(expiresMs)) {
      return Math.max(0, Math.floor((expiresMs - nowMs) / 1000));
    }
  }

  const claims = decodeJwtPayload(token);
  if (claims && typeof claims.exp === "number" && Number.isFinite(claims.exp)) {
    return Math.max(0, Math.floor(claims.exp - nowMs / 1000));
  }

  return DEFAULT_SESSION_TTL_SECONDS;
}

/**
 * Construye un JWT de desarrollo/prueba (sin firma secreta) respetando el contrato de claims.
 */
export function createUnsignedJwt(claims: Record<string, unknown>): string {
  const header = encodeBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = encodeBase64Url(JSON.stringify(claims));
  return `${header}.${payload}.mock-signature`;
}
