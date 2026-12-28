"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { httpClient } from "@/shared/api/httpClient";
import type { SessionUser } from "@/types/api";
import { NousLogo } from "./Logo";

const NAV_LINKS = [
  { label: "Buscar carreras", href: "/buscar" },
  { label: "Universidades", href: "/universidades" },
  { label: "Para universidades", href: "/universidad" },
];

interface NavbarProps {
  user?: SessionUser | null;
}

/**
 * Barra de navegación principal para el portal público de estudiantes.
 */
export function Navbar({ user = null }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [cerrandoSesion, setCerrandoSesion] = useState(false);

  const portalLink =
    user?.role === "University"
      ? { label: "Mi universidad", href: "/universidad/dashboard" }
      : user?.role === "Admin"
        ? { label: "Panel admin", href: "/admin/dashboard" }
        : null;

  async function handleLogout() {
    setCerrandoSesion(true);
    try {
      await httpClient.post<{ ok: boolean }>("/api/auth/logout", undefined, {
        internal: true,
      });
    } finally {
      setCerrandoSesion(false);
      setMenuAbierto(false);
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-card/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" aria-label="Ir al inicio de Nous" className="shrink-0">
            <NousLogo variant="light" size="md" />
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`) ||
                (pathname === "/" && item.href === "/buscar");

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-mint-100 text-navy-900"
                      : "text-ink-secondary hover:bg-slate-100 hover:text-navy-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/favoritos"
            aria-label="Notificaciones y favoritos"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface-card text-ink-secondary transition-colors hover:bg-slate-50 hover:text-navy-900"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
              />
            </svg>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              {portalLink ? (
                <Link
                  href={portalLink.href}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-mint-100 px-3.5 text-sm font-medium text-navy-900 transition-colors hover:bg-mint-50"
                >
                  {portalLink.label}
                </Link>
              ) : null}
              <span className="max-w-36 truncate text-sm font-medium text-navy-900">
                {user.fullName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={cerrandoSesion}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-surface-card px-3.5 text-sm font-medium text-ink-primary transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                {cerrandoSesion ? "Saliendo..." : "Cerrar sesión"}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-navy-900 px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-navy-800"
            >
              Iniciar sesión
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuAbierto((prev) => !prev)}
          aria-expanded={menuAbierto}
          aria-label="Abrir menú de navegación"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-border-subtle text-navy-900 md:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-5 w-5"
            aria-hidden="true"
          >
            {menuAbierto ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {menuAbierto ? (
        <div className="border-t border-border-subtle bg-surface-card px-4 py-4 md:hidden">
          <nav aria-label="Navegación móvil" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuAbierto(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-primary hover:bg-mint-50"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/favoritos"
              onClick={() => setMenuAbierto(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink-primary hover:bg-mint-50"
            >
              Favoritos y comparador
            </Link>
            {user ? (
              <>
                {portalLink ? (
                  <Link
                    href={portalLink.href}
                    onClick={() => setMenuAbierto(false)}
                    className="rounded-lg bg-mint-50 px-3 py-2 text-sm font-medium text-navy-900"
                  >
                    {portalLink.label}
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={cerrandoSesion}
                  className="mt-2 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-border-subtle px-4 text-sm font-medium text-navy-900 disabled:opacity-50"
                >
                  {cerrandoSesion
                    ? "Saliendo..."
                    : `Cerrar sesión (${user.fullName})`}
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuAbierto(false)}
                className="mt-2 inline-flex h-10 items-center justify-center rounded-lg bg-navy-900 px-4 text-sm font-medium text-white"
              >
                Iniciar sesión
              </Link>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
