"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Button, Card, Input } from "@/shared/ui";
import { useLoginForm } from "../hooks/useLoginForm";
import { AuthErrorBanner } from "./AuthErrorBanner";

interface LoginFormProps {
  embedded?: boolean;
  onSwitchToRegister?: () => void;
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
 * Formulario de inicio de sesión para estudiantes, universidades y administradores.
 */
export function LoginForm({
  embedded = false,
  onSwitchToRegister,
}: LoginFormProps) {
  const {
    values,
    fieldErrors,
    backendError,
    isSubmitting,
    authenticatedUser,
    updateField,
    handleSubmit,
  } = useLoginForm();
  const [mostrarClave, setMostrarClave] = useState(false);
  const [avisoGoogle, setAvisoGoogle] = useState(false);
  const [avisoOlvido, setAvisoOlvido] = useState(false);

  const content = authenticatedUser ? (
    <div className="space-y-4 py-2 text-center">
      <div className="flex justify-center">
        <Badge variant="success" dot>
          Sesión iniciada (simulada)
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
        La redirección automática con cookie de sesión se activará al integrar
        el cliente HTTP (#6).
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
        ) : (
          <Link href="/buscar" className="flex-1">
            <Button variant="secondary" fullWidth>
              Explorar carreras
            </Button>
          </Link>
        )}
      </div>
    </div>
  ) : (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-navy-900">
          Bienvenido de nuevo
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Ingresa para continuar donde ibas.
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
          El acceso con Google estará disponible próximamente. Por ahora puedes
          ingresar con tu correo y contraseña.
        </p>
      ) : null}

      <div className="flex items-center gap-3 text-xs text-ink-muted">
        <span className="h-px flex-1 bg-border-subtle" />
        <span>o</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password-input"
              className="text-xs font-medium text-ink-primary"
            >
              Contraseña
            </label>
            <button
              type="button"
              onClick={() => setAvisoOlvido((prev) => !prev)}
              className="cursor-pointer text-xs font-medium text-mint-600 underline-offset-4 hover:underline"
            >
              ¿La olvidaste?
            </button>
          </div>
          <Input
            id="login-password-input"
            name="password"
            type={mostrarClave ? "text" : "password"}
            placeholder="Tu contraseña"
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
          {avisoOlvido ? (
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-ink-secondary">
              Para recuperar tu contraseña, escríbenos a{" "}
              <span className="font-semibold text-navy-900">
                soporte@nous.edu.co
              </span>
              .
            </p>
          ) : null}
        </div>

        <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Iniciando sesión..." : "Iniciar sesión"}
        </Button>

        <p className="text-center text-xs text-ink-secondary">
          ¿No tienes cuenta?{" "}
          {onSwitchToRegister ? (
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="cursor-pointer font-semibold text-mint-600 underline-offset-4 hover:underline"
            >
              Crea una gratis
            </button>
          ) : (
            <Link
              href="/registro"
              className="font-semibold text-mint-600 underline-offset-4 hover:underline"
            >
              Crea una gratis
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

  if (embedded) {
    return content;
  }

  return <Card padding="lg">{content}</Card>;
}
