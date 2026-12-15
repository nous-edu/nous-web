"use client";

import Link from "next/link";
import { Badge, Button, Input, Select } from "@/shared/ui";
import { CIUDADES_COLOMBIA } from "../constants";
import { useRegisterStudentForm } from "../hooks/useRegisterStudentForm";
import { AuthErrorBanner } from "./AuthErrorBanner";

/**
 * Formulario de registro para nuevos estudiantes.
 */
export function RegisterStudentForm() {
  const {
    values,
    fieldErrors,
    backendError,
    isSubmitting,
    registeredUser,
    updateField,
    handleSubmit,
  } = useRegisterStudentForm();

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
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <AuthErrorBanner message={backendError} />

      <Input
        name="fullName"
        label="Nombre completo"
        placeholder="Ej. Valentina Mejía"
        autoComplete="name"
        value={values.fullName}
        onChange={(e) => updateField("fullName", e.target.value)}
        error={fieldErrors.fullName}
      />

      <div className="grid gap-4 sm:grid-cols-2">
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

      <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Creando cuenta..." : "Crear cuenta de estudiante"}
      </Button>

      <p className="text-center text-xs text-ink-secondary">
        ¿Ya tienes cuenta?{" "}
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
