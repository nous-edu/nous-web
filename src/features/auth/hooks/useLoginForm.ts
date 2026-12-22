"use client";

import { useRouter } from "next/navigation";
import {
  ROLE_DEFAULT_ROUTES,
  sanitizeRedirectPath,
} from "@/shared/api/routeGuard";
import { login } from "../api";
import type { AuthSessionResult, LoginPayload } from "../types";
import { validateLogin } from "../validation";
import { useValidatedAuthForm } from "./useValidatedAuthForm";

const INITIAL_VALUES: LoginPayload = {
  email: "",
  password: "",
};

interface UseLoginFormOptions {
  redirectTo?: string;
}

/**
 * Hook de estado, validación, sesión httpOnly y redirección por rol en inicio de sesión.
 */
export function useLoginForm(options: UseLoginFormOptions = {}) {
  const router = useRouter();

  const form = useValidatedAuthForm<LoginPayload, AuthSessionResult>({
    initialValues: INITIAL_VALUES,
    validate: validateLogin,
    submitRequest: login,
    fallbackErrorMessage: "Ocurrió un error inesperado al iniciar sesión.",
    onSuccess: (response) => {
      const fallbackRoute = ROLE_DEFAULT_ROUTES[response.user.role];
      const destination = options.redirectTo
        ? sanitizeRedirectPath(options.redirectTo, fallbackRoute)
        : fallbackRoute;
      router.push(destination);
      router.refresh();
    },
  });

  return {
    ...form,
    authenticatedUser: form.result?.user ?? null,
  };
}
