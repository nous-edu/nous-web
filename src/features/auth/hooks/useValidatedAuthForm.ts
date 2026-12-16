"use client";

import { FormEvent, useState } from "react";
import { AuthApiError } from "../api";
import type { FieldErrors, ValidationResult } from "../validation";

interface UseValidatedAuthFormOptions<TValues, TResponse> {
  initialValues: TValues;
  validate: (values: TValues) => ValidationResult<TValues>;
  submitRequest: (values: TValues) => Promise<TResponse>;
  fallbackErrorMessage: string;
  onSuccess?: (response: TResponse) => void;
}

/**
 * Hook base reutilizable para formularios de autenticación con validación cliente y errores del backend.
 */
export function useValidatedAuthForm<TValues extends object, TResponse>({
  initialValues,
  validate,
  submitRequest,
  fallbackErrorMessage,
  onSuccess,
}: UseValidatedAuthFormOptions<TValues, TResponse>) {
  const [values, setValues] = useState<TValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<TValues>>({});
  const [backendError, setBackendError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<TResponse | null>(null);

  function updateField<K extends keyof TValues>(field: K, value: TValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (backendError) setBackendError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBackendError(null);

    const validation = validate(values);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await submitRequest(values);
      setResult(response);
      onSuccess?.(response);
    } catch (error) {
      if (error instanceof AuthApiError) {
        setBackendError(error.message);
        if (Object.keys(error.fieldErrors).length > 0) {
          setFieldErrors(error.fieldErrors as FieldErrors<TValues>);
        }
      } else {
        setBackendError(fallbackErrorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    values,
    fieldErrors,
    backendError,
    isSubmitting,
    result,
    updateField,
    handleSubmit,
  };
}
