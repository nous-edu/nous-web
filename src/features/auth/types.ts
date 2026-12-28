import type { UserRole as SharedUserRole } from "@/types/api";

export type UserRole = SharedUserRole;

export type UniversityType = "Publica" | "Privada";

export type UniversityStatus = "Pending" | "Approved" | "Rejected";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  city: string;
  createdAt?: string;
}

export interface LoginResponse {
  token: string;
  expiresAt?: string;
  user: AuthUser;
}

export interface RegisterStudentResponse {
  token: string;
  expiresAt?: string;
  user: AuthUser;
}

export interface AuthSessionResult {
  user: AuthUser;
  expiresAt?: string;
}

export interface AuthRequestOptions {
  idempotencyKey?: string;
}

export interface UniversitySummary {
  id: string;
  ownerUserId: string;
  name: string;
  nit: string;
  type: UniversityType;
  city: string;
  website: string;
  description?: string;
  highQualityAccreditation: boolean;
  status: UniversityStatus;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterStudentPayload {
  fullName: string;
  email: string;
  city: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface AuthRequestOptions {
  idempotencyKey?: string;
}

export interface RegisterUniversityPayload {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  nit: string;
  type: UniversityType;
  city: string;
  website: string;
  description: string;
}

export interface RegisterUniversityResponse {
  user: AuthUser;
  university: UniversitySummary;
  message: string;
}

/**
 * Formato de error estándar definido en 02-arquitectura.md o ProblemDetails de ASP.NET Core.
 */
export interface BackendErrorPayload {
  error?: string;
  message?: string;
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string[]>;
}
