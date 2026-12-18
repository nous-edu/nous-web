import "server-only";

/** Secretos del servidor. Este módulo nunca debe importarse desde componentes cliente. */
export const serverEnv = {
  jwtSecret: process.env.JWT_SECRET,
} as const;
