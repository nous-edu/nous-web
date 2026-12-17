"use client";

import { registerStudent } from "../api";
import type { RegisterStudentPayload, RegisterStudentResponse } from "../types";
import { validateRegisterStudent } from "../validation";
import { useValidatedAuthForm } from "./useValidatedAuthForm";

const INITIAL_VALUES: RegisterStudentPayload = {
  fullName: "",
  email: "",
  city: "Medellín",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
};

/**
 * Hook de estado, validación y manejo de errores para el registro de estudiante.
 */
export function useRegisterStudentForm() {
  const form = useValidatedAuthForm<
    RegisterStudentPayload,
    RegisterStudentResponse
  >({
    initialValues: INITIAL_VALUES,
    validate: validateRegisterStudent,
    submitRequest: (values, options) => registerStudent(values, options),
    fallbackErrorMessage: "Ocurrió un error inesperado al crear tu cuenta.",
  });

  return {
    ...form,
    registeredUser: form.result?.user ?? null,
  };
}
