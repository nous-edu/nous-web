import Link from "next/link";
import { WelcomeOrbSplash } from "@/features/auth";
import { Avatar, Badge, Button, Card, Input, Select } from "@/shared/ui";

const CIUDADES_EJEMPLO = [
  { label: "Todas las ciudades", value: "" },
  { label: "Medellín", value: "medellin" },
  { label: "Bogotá", value: "bogota" },
  { label: "Cali", value: "cali" },
  { label: "Barranquilla", value: "barranquilla" },
  { label: "Bucaramanga", value: "Bucaramanga" },
  { label: "Manizales", value: "Manizales" },
  { label: "Cartagena", value: "Cartagena" },
  { label: "Santa Marta", value: "Santa Marta" },
  { label: "Montería", value: " Montería" },
  { label: "Cúcuta", value: "Cúcuta" },
];

const FILTROS_RAPIDOS = [
  "Ciudad",
  "Modalidad",
  "Precio por semestre",
  "Duración",
  "Pública o privada",
];

/**
 * Página principal del portal estudiantil con buscador inicial y vista previa del sistema de diseño.
 */
export default function HomePage() {
  return (
    <>
      <WelcomeOrbSplash />
      <section className="border-b border-border-subtle bg-mint-50 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h1 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Encuentra dónde estudiar lo que te gusta
          </h1>

          <Card padding="sm" className="mx-auto mt-8 max-w-3xl text-left">
            <form
              action="/buscar"
              className="grid gap-2.5 sm:grid-cols-[1fr_200px_auto]"
            >
              <Input
                name="q"
                placeholder="Ej. Ingeniería de Sistemas, Psicología..."
                aria-label="Buscar carrera o programa"
                leftIcon={
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                      clipRule="evenodd"
                    />
                  </svg>
                }
              />

              <Select
                name="ciudad"
                aria-label="Filtrar por ciudad"
                options={CIUDADES_EJEMPLO}
              />

              <Button type="submit" size="md" className="px-6">
                Buscar
              </Button>
            </form>
          </Card>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {FILTROS_RAPIDOS.map((filtro) => (
              <Link
                key={filtro}
                href="/buscar"
                className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-navy-900/30 hover:text-navy-900"
              >
                <span>{filtro}</span>
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-3.5 w-3.5 text-ink-muted"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-secondary">
                Programas destacados para empezar a explorar
              </p>
              <Link
                href="/buscar"
                className="text-sm font-medium text-navy-900 underline-offset-4 hover:underline"
              >
                Ver todos
              </Link>
            </div>

            <Card
              interactive
              className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <Avatar initials="UV" size="md" shape="square" tone="navy" />
                <div>
                  <p className="text-xs font-medium text-ink-secondary">
                    Universidad del Valle de Aburrá
                  </p>
                  <h2 className="mt-0.5 text-base font-bold text-navy-900">
                    Ingeniería de Sistemas
                  </h2>
                  <p className="mt-1 text-xs text-ink-secondary">
                    10 semestres · Presencial · Medellín ·{" "}
                    <span className="font-semibold text-ink-primary">
                      $5.800.000 / semestre
                    </span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Badge>Acreditación Alta Calidad</Badge>
                    <Badge>Privada</Badge>
                    <Badge variant="mint">Verificada</Badge>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:w-48">
                <Button fullWidth>Solicitar información</Button>
                <Button variant="secondary" fullWidth>
                  Guardar / Comparar
                </Button>
              </div>
            </Card>
          </div>

          <aside className="space-y-4">
            <Card padding="none" className="overflow-hidden">
              <div className="flex h-32 items-center justify-center bg-mint-50 text-xs font-medium text-ink-muted">
                Campus universitario
              </div>
              <div className="p-5">
                <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                  Universidad destacada
                </p>
                <h3 className="mt-1 text-base font-bold text-navy-900">
                  Explora instituciones verificadas
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  Compara carreras, costos por semestre, modalidades y
                  acreditación en un solo lugar.
                </p>
                <Link
                  href="/buscar"
                  className="mt-3 inline-block text-xs font-semibold text-navy-900 underline underline-offset-4"
                >
                  Explorar universidades
                </Link>
              </div>
            </Card>

            <Card>
              <h3 className="text-base font-bold text-navy-900">
                ¿No sabes qué estudiar?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Haz el test vocacional y descubre qué carreras van con tus
                intereses.
              </p>
              <Link href="/test" className="mt-4 block">
                <Button variant="secondary" fullWidth>
                  Hacer el test
                </Button>
              </Link>
            </Card>
          </aside>
        </div>
      </section>
    </>
  );
}
