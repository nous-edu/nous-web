"use client";

import { login } from "../api";
import type { LoginPayload, LoginResponse } from "../types";
import { validateLogin } from "../validation";
import { useValidatedAuthForm } from "./useValidatedAuthForm";

const INITIAL_VALUES: LoginPayload = {
  email: "",
  password: "",
};

/**
 * Hook de estado, validación y manejo de errores para el inicio de sesión.
 */
export function useLoginForm() {
  const form = useValidatedAuthForm<LoginPayload, LoginResponse>({
    initialValues: INITIAL_VALUES,
    validate: validateLogin,
    submitRequest: login,
    fallbackErrorMessage: "Ocurrió un error inesperado al iniciar sesión.",
  });

  return {
    ...form,
    authenticatedUser: form.result?.user ?? null,
  };
}
