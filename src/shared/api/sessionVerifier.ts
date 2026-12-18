import { jwtVerify } from "jose";
import { env } from "../config/env";
import { serverEnv } from "../config/serverEnv";
import type { SessionUser } from "../../types/api";
import { getSessionUserFromToken } from "./jwt";

interface SessionVerificationOptions {
  jwtSecret?: string | null;
  useMocks?: boolean;
  isProduction?: boolean;
}

/** Valida la firma HS256 antes de usar claims para autorizar una ruta. */
export async function verifySessionUserFromToken(
  token: string | null | undefined,
  options: SessionVerificationOptions = {},
): Promise<SessionUser | null> {
  if (!token) return null;

  const useMocks = options.useMocks ?? env.useMocks;
  const isProduction = options.isProduction ?? env.isProduction;
  if (useMocks && !isProduction) {
    return getSessionUserFromToken(token);
  }

  const jwtSecret =
    options.jwtSecret === undefined ? serverEnv.jwtSecret : options.jwtSecret;
  if (!jwtSecret) return null;

  try {
    await jwtVerify(token, new TextEncoder().encode(jwtSecret), {
      algorithms: ["HS256"],
    });
    return getSessionUserFromToken(token);
  } catch {
    return null;
  }
}
