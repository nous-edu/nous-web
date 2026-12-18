"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Button, Card, Input } from "@/shared/ui";
import { useLoginForm } from "../hooks/useLoginForm";
import { AuthErrorBanner } from "./AuthErrorBanner";

interface LoginFormProps {
  redirectTo?: string;
  embedded?: boolean;
  onSwitchToRegister?: () => void;
}

/**
 * Formulario de inicio de sesión para estudiantes, universidades y administradores.
 */
export function LoginForm({
  redirectTo,
}: LoginFormProps) {
  const {
    values,
    fieldErrors,
    backendError,
    isSubmitting,
    authenticatedUser,
    updateField,
    handleSubmit,
  } = useLoginForm({ redirectTo });
  const [mostrarClave, setMostrarClave] = useState(false);

  if (authenticatedUser) {
    return (
      <Card padding="lg" className="space-y-4 text-center">
        <div className="flex justify-center">
          <Badge variant="success" dot>
            Sesión iniciada
          </Badge>
        </div>
        <h2 className="text-xl font-bold text-navy-900">
          ¡Bienvenido, {authenticatedUser.fullName}!
        </h2>
        <p className="text-sm text-ink-secondary">
          Ingresaste con el rol{" "}
          <span className="font-semibold text-navy-900">
            {authenticatedUser.role}
          </span>{" "}
          ({authenticatedUser.email}).
        </p>
        <p className="text-xs text-ink-muted">
          Redirigiendo a tu panel correspondiente...
        </p>
        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <Link href="/" className="flex-1">
            <Button fullWidth>Ir al inicio</Button>
          </Link>
          {authenticatedUser.role === "University" ? (
            <Link href="/universidad/dashboard" className="flex-1">
              <Button variant="secondary" fullWidth>
                Portal universidad
              </Button>
            </Link>
          ) : authenticatedUser.role === "Admin" ? (
            <Link href="/admin/dashboard" className="flex-1">
              <Button variant="secondary" fullWidth>
                Panel administrador
              </Button>
            </Link>
          ) : (
            <Link href="/buscar" className="flex-1">
              <Button variant="secondary" fullWidth>
                Explorar carreras
              </Button>
            </Link>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card padding="lg">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <AuthErrorBanner message={backendError} />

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

        <div className="space-y-1.5">
          <Input
            name="password"
            type={mostrarClave ? "text" : "password"}
            label="Contraseña"
            placeholder="Mínimo 6 caracteres"
            autoComplete="current-password"
            value={values.password}
            onChange={(e) => updateField("password", e.target.value)}
            error={fieldErrors.password}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setMostrarClave((prev) => !prev)}
              className="cursor-pointer text-xs font-medium text-ink-secondary hover:text-navy-900"
            >
              {mostrarClave ? "Ocultar contraseña" : "Mostrar contraseña"}
            </button>
          </div>
        </div>

        <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Iniciando sesión..." : "Iniciar sesión"}
        </Button>

        <p className="text-center text-xs text-ink-secondary">
          ¿Aún no tienes cuenta?{" "}
          <Link
            href="/registro"
            className="font-semibold text-navy-900 underline-offset-4 hover:underline"
          >
            Regístrate aquí
          </Link>
        </p>
      </form>
    </Card>
  );
}
