"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { isApiError } from "@/shared/api";
import { Button, Card, Input } from "@/shared/ui";
import { submitInfoRequest } from "../api";
import type { InfoRequestResponse } from "../types";

export interface InfoRequestModalProps {
  programId: string;
  programTitle: string;
  universityName: string;
  open: boolean;
  onClose: () => void;
}

interface FormErrors {
  message?: string;
  phone?: string;
}

function validateInfoRequest(message: string, phone: string): FormErrors {
  const errors: FormErrors = {};
  const trimmedMessage = message.trim();
  const digitsOnly = phone.replace(/\D/g, "");

  if (trimmedMessage.length < 10) {
    errors.message =
      "Cuéntale a la universidad qué necesitas saber (mínimo 10 caracteres).";
  }

  if (digitsOnly.length < 7 || digitsOnly.length > 10) {
    errors.phone = "Ingresa un número de teléfono válido (7 a 10 dígitos).";
  }

  return errors;
}

/**
 * Modal accesible para enviar una solicitud de información (`POST /api/programs/{id}/info-requests`).
 */
export function InfoRequestModal({
  programId,
  programTitle,
  universityName,
  open,
  onClose,
}: InfoRequestModalProps) {
  const [message, setMessage] = useState(
    `Quisiera recibir información sobre admisiones y costos de ${programTitle}.`,
  );
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<InfoRequestResponse | null>(
    null,
  );

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateInfoRequest(message, phone);
    setFieldErrors(errors);
    setSubmitError(null);
    setRequiresAuth(false);

    if (errors.message || errors.phone) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await submitInfoRequest(programId, { message, phone });
      setConfirmation(response);
    } catch (error) {
      if (isApiError(error)) {
        if (error.status === 401) {
          setRequiresAuth(true);
          setSubmitError(
            "Inicia sesión con tu cuenta de estudiante para enviar la solicitud.",
          );
        } else {
          setSubmitError(error.message);
        }
      } else {
        setSubmitError(
          "No fue posible enviar la solicitud. Intenta nuevamente.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmitError(null);
    setRequiresAuth(false);
    setFieldErrors({});
    setConfirmation(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-request-modal-title"
        className="w-full max-w-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <Card padding="lg" className="space-y-5 shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-mint-600">
                {universityName}
              </p>
              <h2
                id="info-request-modal-title"
                className="mt-0.5 text-lg font-bold text-navy-900"
              >
                Solicitar información
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">{programTitle}</p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar formulario"
              className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-slate-100 hover:text-navy-900"
            >
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          </div>

          {confirmation ? (
            <div className="space-y-4">
              <div
                role="status"
                className="rounded-xl border border-mint-100 bg-mint-50 p-4"
              >
                <p className="text-sm font-semibold text-navy-900">
                  ¡Solicitud enviada!
                </p>
                <p className="mt-1 text-sm text-ink-secondary">
                  {universityName} recibió tu consulta sobre{" "}
                  <strong>{confirmation.programTitle}</strong> y podrá
                  contactarte al número <strong>{confirmation.phone}</strong>.
                </p>
              </div>

              <div className="flex justify-end">
                <Button type="button" onClick={handleClose}>
                  Entendido
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="info-request-message"
                  className="text-xs font-medium text-ink-primary"
                >
                  Mensaje
                </label>
                <textarea
                  id="info-request-message"
                  name="message"
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className={`w-full rounded-lg border bg-surface-card p-3 text-sm text-ink-primary outline-none transition-colors focus:border-navy-900 ${
                    fieldErrors.message
                      ? "border-red-500"
                      : "border-border-subtle"
                  }`}
                  placeholder="Ej. Quisiera saber si hay becas para este programa."
                />
                {fieldErrors.message ? (
                  <p className="text-xs text-red-600">{fieldErrors.message}</p>
                ) : null}
              </div>

              <Input
                id="info-request-phone"
                name="phone"
                type="tel"
                label="Teléfono de contacto"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Ej. 3001234567"
                error={fieldErrors.phone}
              />

              {submitError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                  <p>{submitError}</p>
                  {requiresAuth ? (
                    <Link
                      href={`/login?redirect=${encodeURIComponent(`/programas/${programId}`)}`}
                      className="mt-1 inline-block font-semibold underline"
                    >
                      Ir a iniciar sesión
                    </Link>
                  ) : null}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Enviando..." : "Enviar solicitud"}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
