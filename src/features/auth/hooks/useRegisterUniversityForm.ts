"use client";

import { registerUniversity } from "../api";
import type {
  RegisterUniversityPayload,
  RegisterUniversityResponse,
} from "../types";
import { validateRegisterUniversity } from "../validation";
import { useValidatedAuthForm } from "./useValidatedAuthForm";

const INITIAL_VALUES: RegisterUniversityPayload = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  name: "",
  nit: "",
  type: "Privada",
  city: "Medellín",
  website: "",
  description: "",
};

/**
 * Hook de estado, validación y confirmación pendiente de aprobación para universidades.
 */
export function useRegisterUniversityForm() {
  const form = useValidatedAuthForm<
    RegisterUniversityPayload,
    RegisterUniversityResponse
  >({
    initialValues: INITIAL_VALUES,
    validate: validateRegisterUniversity,
    submitRequest: (values, options) => registerUniversity(values, options),
    fallbackErrorMessage:
      "Ocurrió un error inesperado al registrar la institución.",
  });

  return {
    ...form,
    pendingResult: form.result,
  };
}
