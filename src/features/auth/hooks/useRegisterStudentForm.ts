"use client";

import { useRouter } from "next/navigation";
import { registerStudent } from "../api";
import type { AuthSessionResult, RegisterStudentPayload } from "../types";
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
  const router = useRouter();

  const form = useValidatedAuthForm<RegisterStudentPayload, AuthSessionResult>({
    initialValues: INITIAL_VALUES,
    validate: validateRegisterStudent,
    submitRequest: (values, options) => registerStudent(values, options),
    fallbackErrorMessage: "Ocurrió un error inesperado al crear tu cuenta.",
    onSuccess: () => {
      router.refresh();
    },
  });

  return {
    ...form,
    registeredUser: form.result?.user ?? null,
  };
}
