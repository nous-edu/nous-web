"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Button, Input, Select } from "@/shared/ui";
import { CIUDADES_COLOMBIA } from "../constants";
import { useRegisterStudentForm } from "../hooks/useRegisterStudentForm";
import { AuthErrorBanner } from "./AuthErrorBanner";

interface RegisterStudentFormProps {
  onSwitchToLogin?: () => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 01-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A12 12 0 0012 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27a7.2 7.2 0 010-4.54V6.63H1.28a12 12 0 000 10.74l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 001.28 6.63l4 3.1C6.23 6.88 8.88 4.77 12 4.77z"
      />
    </svg>
  );
}

/**
 * Formulario de registro para nuevos estudiantes dentro del Pase Nous.
 */
export function RegisterStudentForm({
  onSwitchToLogin,
}: RegisterStudentFormProps) {
  const {
    values,
    fieldErrors,
    backendError,
    isSubmitting,
    registeredUser,
    updateField,
    handleSubmit,
  } = useRegisterStudentForm();
  const [avisoGoogle, setAvisoGoogle] = useState(false);

  if (registeredUser) {
    return (
      <div className="space-y-4 py-2 text-center">
        <div className="flex justify-center">
          <Badge variant="success" dot>
            Cuenta creada
          </Badge>
        </div>
        <h3 className="text-lg font-bold text-navy-900">
          ¡Bienvenido a Nous, {registeredUser.fullName}!
        </h3>
        <p className="text-sm text-ink-secondary">
          Tu cuenta de estudiante ({registeredUser.email}) ya está lista para
          explorar carreras y guardar tus programas favoritos.
        </p>
        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <Link href="/buscar" className="flex-1">
            <Button fullWidth>Buscar carreras</Button>
          </Link>
          <Link href="/test" className="flex-1">
            <Button variant="secondary" fullWidth>
              Hacer test vocacional
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-navy-900">
          Crea tu cuenta
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Es gratis y toma menos de un minuto.
        </p>
      </div>

      <button
        type="button"
        onClick={() => setAvisoGoogle((prev) => !prev)}
        className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-border-subtle bg-surface-card px-4 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50"
      >
        <GoogleIcon />
        <span>Continuar con Google</span>
      </button>

      {avisoGoogle ? (
        <p className="rounded-lg bg-mint-50 px-3 py-2 text-xs text-navy-900">
          El registro con Google estará disponible próximamente. Completa tus
          datos abajo para crear tu cuenta.
        </p>
      ) : null}

      <div className="flex items-center gap-3 text-xs text-ink-muted">
        <span className="h-px flex-1 bg-border-subtle" />
        <span>o</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <AuthErrorBanner message={backendError} />

        <Input
          name="fullName"
          label="Nombre completo"
          placeholder="Tu nombre y apellido"
          autoComplete="name"
          value={values.fullName}
          onChange={(e) => updateField("fullName", e.target.value)}
          error={fieldErrors.fullName}
        />

        <div className="grid gap-3.5 sm:grid-cols-2">
          <Input
            name="email"
            type="email"
            label="Correo electrónico"
            placeholder="tucorreo@ejemplo.com"
            autoComplete="email"
            value={values.email}
            onChange={(e) => updateField("email", e.target.value)}
            error={fieldErrors.email}
          />

          <Select
            name="city"
            label="Ciudad"
            options={CIUDADES_COLOMBIA}
            value={values.city}
            onChange={(e) => updateField("city", e.target.value)}
            error={fieldErrors.city}
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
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

        <div className="space-y-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-ink-secondary">
            <input
              type="checkbox"
              name="acceptTerms"
              checked={values.acceptTerms}
              onChange={(e) => updateField("acceptTerms", e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border-subtle accent-navy-900"
            />
            <span>
              Acepto los{" "}
              <span className="font-medium text-mint-600 underline underline-offset-2">
                términos de uso
              </span>{" "}
              y la{" "}
              <span className="font-medium text-mint-600 underline underline-offset-2">
                política de tratamiento de datos
              </span>
              .
            </span>
          </label>
          {fieldErrors.acceptTerms ? (
            <p role="alert" className="text-xs font-medium text-red-600">
              {fieldErrors.acceptTerms}
            </p>
          ) : null}
        </div>

        <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Creando tu cuenta..." : "Crear mi cuenta"}
        </Button>

        <p className="text-center text-xs text-ink-secondary">
          ¿Ya tienes cuenta?{" "}
          {onSwitchToLogin ? (
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="cursor-pointer font-semibold text-mint-600 underline-offset-4 hover:underline"
            >
              Inicia sesión
            </button>
          ) : (
            <Link
              href="/login"
              className="font-semibold text-mint-600 underline-offset-4 hover:underline"
            >
              Inicia sesión
            </Link>
          )}
        </p>

        <div className="border-t border-border-subtle pt-3 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-ink-secondary transition-colors hover:text-navy-900"
          >
            Seguir explorando sin cuenta
          </Link>
        </div>
      </form>
    </div>
  );
}
