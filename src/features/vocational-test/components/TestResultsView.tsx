"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isApiError } from "@/shared/api";
import { Badge, Button, Card } from "@/shared/ui";
import { getMyTestAttempts } from "../api";
import { RIASEC_META } from "../constants";
import { readLatestAttempt, saveLatestAttempt } from "../storage";
import type { TestAttemptResponse } from "../types";
import { RiasecChart } from "./RiasecChart";

/**
 * Muestra el perfil RIASEC y las carreras recomendadas del último intento del test.
 */
export function TestResultsView() {
  const [attempt, setAttempt] = useState<TestAttemptResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadResult() {
      const stored = readLatestAttempt();
      if (stored) {
        if (active) {
          setAttempt(stored);
          setIsLoading(false);
        }
        return;
      }

      try {
        const history = await getMyTestAttempts({
          signal: controller.signal,
        });
        if (!active) return;
        const latest = history[0] ?? null;
        if (latest) {
          saveLatestAttempt(latest);
        }
        setAttempt(latest);
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        if (isApiError(error) && error.status === 401) {
          setRequiresAuth(true);
          setErrorMessage(
            "Inicia sesión para consultar el historial de tus resultados.",
          );
        } else if (isApiError(error)) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage(
            "No fue posible cargar tus resultados. Intenta nuevamente.",
          );
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadResult();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (isLoading) {
    return (
      <Card
        padding="lg"
        role="status"
        aria-busy="true"
        className="animate-pulse space-y-4"
      >
        <p className="sr-only">Cargando tus resultados...</p>
        <div className="h-6 w-1/2 rounded bg-slate-200" />
        <div className="h-48 w-full rounded-xl bg-slate-100" />
      </Card>
    );
  }

  if (errorMessage) {
    return (
      <Card
        padding="lg"
        role="alert"
        className="space-y-3 border-red-200 bg-red-50/50"
      >
        <h2 className="text-base font-bold text-navy-900">
          No pudimos cargar tu resultado
        </h2>
        <p className="text-sm text-red-700">{errorMessage}</p>
        <div className="flex flex-wrap gap-2">
          {requiresAuth ? (
            <Link href="/login?redirect=%2Ftest%2Fresultado">
              <Button size="sm">Iniciar sesión</Button>
            </Link>
          ) : null}
          <Link href="/test">
            <Button variant="secondary" size="sm">
              Ir al test vocacional
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (!attempt) {
    return (
      <Card
        padding="lg"
        className="flex flex-col items-center py-12 text-center"
      >
        <h2 className="text-lg font-bold text-navy-900">
          Aún no tienes resultados del test vocacional
        </h2>
        <p className="mt-2 max-w-md text-sm text-ink-secondary">
          Responde las preguntas paso a paso para descubrir tu perfil RIASEC y
          recibir carreras recomendadas según tus intereses.
        </p>
        <Link href="/test" className="mt-5">
          <Button>Comenzar test vocacional</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card padding="lg" className="space-y-4 border-mint-100 bg-mint-50/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-mint-600 uppercase">
              Áreas principales
            </p>
            <h2 className="text-2xl font-bold text-navy-900">
              {attempt.topAreas
                .map((area) => `${RIASEC_META[area].label} (${area})`)
                .join(" · ")}
            </h2>
            <p className="max-w-2xl text-sm text-ink-secondary">
              {attempt.topAreas
                .map((area) => RIASEC_META[area].description)
                .join(" ")}
            </p>
          </div>

          <Link href="/test" className="shrink-0">
            <Button variant="secondary" size="sm">
              Repetir test
            </Button>
          </Link>
        </div>
      </Card>

      <RiasecChart scores={attempt.scores} topAreas={attempt.topAreas} />

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-navy-900">
            Carreras recomendadas ({attempt.recommendedCareers.length})
          </h2>
          <p className="text-sm text-ink-secondary">
            Ordenadas según la afinidad con tu perfil vocacional.
          </p>
        </div>

        {attempt.recommendedCareers.length === 0 ? (
          <Card>
            <p className="text-sm text-ink-secondary">
              No hay carreras recomendadas disponibles para este intento.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {attempt.recommendedCareers.map((career) => {
              const affinityPercent = Math.round(career.affinity * 100);

              return (
                <Card
                  key={career.careerId}
                  interactive
                  className="flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="neutral">
                        RIASEC: {career.riasecCodes}
                      </Badge>
                      <Badge variant="mint" dot>
                        {affinityPercent}% de afinidad
                      </Badge>
                    </div>

                    <h3 className="text-lg font-bold text-navy-900">
                      {career.name}
                    </h3>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-mint-500"
                        style={{ width: `${affinityPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href={`/carreras/${career.slug}`}>
                      <Button size="sm">Ver carrera</Button>
                    </Link>
                    <Link href={`/buscar?q=${encodeURIComponent(career.name)}`}>
                      <Button variant="secondary" size="sm">
                        Ver programas
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
