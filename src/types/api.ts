export type UserRole = "Student" | "University" | "Admin";

export type ServiceTarget = "core" | "recommender" | "notifications";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  city?: string;
}

/**
 * Formato estándar de error de los backends (ProblemDetails RFC 9457 o { error, message }).
 */
export interface ProblemDetails {
  status?: number;
  type?: string;
  title?: string;
  detail?: string;
  error?: string;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
