"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button } from "./Button";
import { Input } from "./Input";
import { NousLogo } from "./Logo";

const FOOTER_COLUMNS = [
  {
    title: "ESTUDIANTES",
    links: [
      { label: "Buscar carreras", href: "/buscar" },
      { label: "Universidades", href: "/universidades" },
      { label: "Test vocacional", href: "/test" },
      { label: "Favoritos y comparador", href: "/favoritos" },
    ],
  },
  {
    title: "UNIVERSIDADES",
    links: [
      { label: "Publica tus programas", href: "/universidad" },
      { label: "Panel para universidades", href: "/universidad/dashboard" },
      { label: "Verificación de perfil", href: "/universidad" },
      { label: "Contacto comercial", href: "/universidad" },
    ],
  },
  {
    title: "NOUS",
    links: [
      { label: "Sobre nosotros", href: "/" },
      { label: "Centro de ayuda", href: "/" },
      { label: "Registro", href: "/registro" },
      { label: "Contacto", href: "/" },
    ],
  },
];

const LEGAL_LINKS = [
  { label: "Términos de uso", href: "/" },
  { label: "Política de privacidad", href: "/" },
  { label: "Tratamiento de datos personales", href: "/" },
  { label: "Cookies", href: "/" },
];

/**
 * Pie de página institucional de Nous con boletín informativo y enlaces por audiencia.
 */
export function Footer() {
  const [correo, setCorreo] = useState("");
  const [suscrito, setSuscrito] = useState(false);

  function manejarSuscripcion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!correo.trim()) return;
    setSuscrito(true);
    setCorreo("");
  }

  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <NousLogo variant="dark" size="md" />

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Te ayudamos a encontrar dónde estudiar lo que te gusta y a hablar
              directo con las universidades de Colombia.
            </p>

            <div className="mt-6">
              <p className="text-xs font-semibold text-white">
                Recibe fechas de inscripción y becas
              </p>

              <form
                onSubmit={manejarSuscripcion}
                className="mt-2.5 flex max-w-sm flex-col gap-2 sm:flex-row"
              >
                <Input
                  type="email"
                  tone="dark"
                  value={correo}
                  onChange={(e) => {
                    setCorreo(e.target.value);
                    if (suscrito) setSuscrito(false);
                  }}
                  placeholder="tucorreo@ejemplo.com"
                  aria-label="Correo electrónico para recibir fechas y becas"
                />
                <Button type="submit" variant="accent" className="shrink-0">
                  Suscribirme
                </Button>
              </form>

              {suscrito ? (
                <p className="mt-2 text-xs text-mint-500">
                  ¡Listo! Te avisaremos cuando abran convocatorias y becas.
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h2 className="text-xs font-semibold tracking-wider text-white uppercase">
                  {column.title}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-slate-400 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© 2026 Nous. Todos los derechos reservados.</p>

          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
