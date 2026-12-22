"use client";

import Link from "next/link";
import { useState } from "react";
import { NousOrbitalMark } from "@/shared/ui";
import { LoginForm } from "./LoginForm";
import { RegisterTabs, type RegistrationRoleTab } from "./RegisterTabs";

export type AuthModalMode = "login" | "register";

interface PaseNousAuthModalProps {
  initialMode?: AuthModalMode;
  initialRoleTab?: RegistrationRoleTab;
  redirectTo?: string;
}

const BENEFITS = [
  {
    text: "Guarda y compara hasta 3 carreras",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        className="h-4 w-4 text-mint-500"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"
        />
      </svg>
    ),
  },
  {
    text: "Habla directo con las universidades",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        className="h-4 w-4 text-mint-500"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
        />
      </svg>
    ),
  },
  {
    text: "Avisos de inscripciones, becas y eventos",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        className="h-4 w-4 text-mint-500"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
        />
      </svg>
    ),
  },
];

/**
 * Contenedor dividido estilo "Pase Nous" para iniciar sesión o crear cuenta.
 */
export function PaseNousAuthModal({
  initialMode = "login",
  initialRoleTab = "estudiante",
  redirectTo,
}: PaseNousAuthModalProps) {
  const [mode, setMode] = useState<AuthModalMode>(initialMode);

  return (
    <section className="relative flex min-h-[calc(100vh-8rem)] items-center justify-center bg-navy-950/45 px-4 py-8 backdrop-blur-xs sm:px-6 sm:py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-border-subtle bg-surface-card shadow-2xl md:grid-cols-[43%_57%]">
        <aside className="relative flex flex-col justify-between overflow-hidden bg-navy-900 p-8 text-white sm:p-9">
          {/* Marca de agua decorativa con la N de Nous */}
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -bottom-6 h-52 w-52 text-white opacity-[0.05] select-none"
          >
            <path d="M12 12H36V108H12V12Z" fill="currentColor" />
            <path d="M84 12H108V108H84V12Z" fill="currentColor" />
            <path d="M12 12H36L108 108H84L12 12Z" fill="currentColor" />
          </svg>

          <div className="relative space-y-6">
            <div className="flex items-center gap-3">
              <NousOrbitalMark size="sm" />
              <span className="text-sm font-bold tracking-[0.22em] text-white uppercase">
                NOUS
              </span>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-mint-500 uppercase">
                PASE NOUS
              </p>
              <h1 className="text-2xl leading-tight font-bold tracking-tight text-white sm:text-[28px]">
                Entra a tu Pase Nous
              </h1>
              <p className="text-sm leading-relaxed text-slate-300">
                Guarda carreras, compáralas y habla con las universidades desde
                un solo lugar.
              </p>
            </div>
          </div>

          <ul className="relative mt-8 space-y-3 border-t border-white/10 pt-6">
            {BENEFITS.map((item) => (
              <li key={item.text} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  {item.icon}
                </span>
                <span className="text-xs font-medium text-slate-200 sm:text-sm">
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </aside>

        <div className="relative p-6 sm:p-8">
          <Link
            href="/"
            aria-label="Cerrar y seguir explorando"
            className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-slate-100 hover:text-navy-900"
          >
            <svg
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </Link>

          <div
            role="tablist"
            aria-label="Acciones de cuenta"
            className="mb-6 flex gap-6 border-b border-border-subtle pr-8"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => setMode("login")}
              className={`cursor-pointer border-b-2 pb-3 text-sm font-semibold transition-colors ${
                mode === "login"
                  ? "border-navy-900 text-navy-900"
                  : "border-transparent text-ink-secondary hover:text-navy-900"
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => setMode("register")}
              className={`cursor-pointer border-b-2 pb-3 text-sm font-semibold transition-colors ${
                mode === "register"
                  ? "border-navy-900 text-navy-900"
                  : "border-transparent text-ink-secondary hover:text-navy-900"
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {mode === "login" ? (
            <LoginForm
              embedded
              redirectTo={redirectTo}
              onSwitchToRegister={() => setMode("register")}
            />
          ) : (
            <RegisterTabs
              embedded
              initialTab={initialRoleTab}
              onSwitchToLogin={() => setMode("login")}
            />
          )}
        </div>
      </div>
    </section>
  );
}
