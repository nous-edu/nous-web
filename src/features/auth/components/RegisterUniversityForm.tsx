"use client";

import Link from "next/link";
import { Badge, Button, Input, Select } from "@/shared/ui";
import { CIUDADES_COLOMBIA, TIPOS_INSTITUCION } from "../constants";
import { useRegisterUniversityForm } from "../hooks/useRegisterUniversityForm";
import type { UniversityType } from "../types";
import { AuthErrorBanner } from "./AuthErrorBanner";

/**
 * Formulario de registro para universidades con confirmación pendiente de aprobación.
 */
export function RegisterUniversityForm() {
  const {
    values,
    fieldErrors,
    backendError,
    isSubmitting,
    pendingResult,
    updateField,
    handleSubmit,
  } = useRegisterUniversityForm();

  if (pendingResult) {
    return (
      <div className="space-y-4 py-2 text-center">
        <div className="flex justify-center">
          <Badge variant="warning" dot>
            Pendiente de aprobación
          </Badge>
        </div>

        <h3 className="text-xl font-bold text-navy-900">
          Solicitud recibida para {pendingResult.university.name}
        </h3>

        <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-secondary">
          Tu universidad quedó registrada en estado{" "}
          <span className="font-semibold text-navy-900">
            pendiente de aprobación
          </span>
          . El equipo de Nous verificará el NIT ({pendingResult.university.nit})
          y te notificará al correo{" "}
          <span className="font-semibold text-navy-900">
            {pendingResult.user.email}
          </span>{" "}
          cuando el perfil sea activado.
        </p>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <Link href="/" className="flex-1">
            <Button fullWidth>Volver al inicio</Button>
          </Link>
          <Link href="/login" className="flex-1">
            <Button variant="secondary" fullWidth>
              Ir a iniciar sesión
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <AuthErrorBanner message={backendError} />

      <div className="space-y-4">
        <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
          Datos de la institución
        </p>

        <Input
          name="name"
          label="Nombre de la institución"
          placeholder="Ej. Universidad del Valle de Aburrá"
          value={values.name}
          onChange={(e) => updateField("name", e.target.value)}
          error={fieldErrors.name}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="nit"
            label="NIT"
            placeholder="890980040-1"
            value={values.nit}
            onChange={(e) => updateField("nit", e.target.value)}
            error={fieldErrors.nit}
          />

          <Select
            name="type"
            label="Tipo de institución"
            options={TIPOS_INSTITUCION}
            value={values.type}
            onChange={(e) =>
              updateField("type", e.target.value as UniversityType)
            }
            error={fieldErrors.type}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            name="city"
            label="Ciudad"
            options={CIUDADES_COLOMBIA}
            value={values.city}
            onChange={(e) => updateField("city", e.target.value)}
            error={fieldErrors.city}
          />

          <Input
            name="website"
            type="url"
            label="Sitio web"
            placeholder="https://www.universidad.edu.co"
            value={values.website}
            onChange={(e) => updateField("website", e.target.value)}
            error={fieldErrors.website}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="university-description"
            className="text-xs font-medium text-ink-primary"
          >
            Descripción breve (opcional)
          </label>
          <textarea
            id="university-description"
            name="description"
            rows={3}
            maxLength={600}
            placeholder="Cuenta brevemente sobre los programas y trayectoria de tu institución."
            value={values.description}
            onChange={(e) => updateField("description", e.target.value)}
            className="w-full rounded-lg border border-border-subtle bg-surface-card p-3 text-sm text-ink-primary outline-none transition-colors placeholder:text-ink-muted focus:border-navy-900"
          />
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>{fieldErrors.description ?? "Máximo 600 caracteres."}</span>
            <span>{values.description.length}/600</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-border-subtle pt-4">
        <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
          Cuenta del responsable
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="fullName"
            label="Nombre del responsable"
            placeholder="Ej. María Camila Orozco"
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            error={fieldErrors.fullName}
          />

          <Input
            name="email"
            type="email"
            label="Correo institucional"
            placeholder="admisiones@universidad.edu.co"
            autoComplete="email"
            value={values.email}
            onChange={(e) => updateField("email", e.target.value)}
            error={fieldErrors.email}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="password"
            type="password"
            label="Contraseña"
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => updateField("password", e.target.value)}
            error={fieldErrors.password}
          />

          <Input
            name="confirmPassword"
            type="password"
            label="Confirmar contraseña"
            placeholder="Repite tu contraseña"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(e) => updateField("confirmPassword", e.target.value)}
            error={fieldErrors.confirmPassword}
          />
        </div>
      </div>

      <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
        {isSubmitting
          ? "Enviando solicitud..."
          : "Registrar universidad para aprobación"}
      </Button>

      <p className="text-center text-xs text-ink-secondary">
        ¿Ya tienes una cuenta aprobada?{" "}
        <Link
          href="/login"
          className="font-semibold text-navy-900 underline-offset-4 hover:underline"
        >
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
