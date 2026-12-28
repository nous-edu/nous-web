"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isApiError } from "@/shared/api";
import { Badge, Button, Card } from "@/shared/ui";
import { getTestQuestions, submitTestAttempt } from "../api";
import { saveLatestAttempt } from "../storage";
import type { TestQuestion } from "../types";

/**
 * Cuestionario vocacional RIASEC paso a paso (`GET /api/test/questions` y `POST /api/test/attempts`).
 */
export function VocationalTestWizard() {
  const router = useRouter();
  const [questions, setQuestions] = useState<TestQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersByQuestion, setAnswersByQuestion] = useState<
    Record<number, number>
  >({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const retryLoad = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadQuestions() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const result = await getTestQuestions({ signal: controller.signal });
        if (!active) return;
        setQuestions(result);
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        const message = isApiError(error)
          ? error.message
          : "No pudimos cargar las preguntas del test. Intenta nuevamente.";
        setLoadError(message);
      } finally {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadQuestions();

    return () => {
      active = false;
      controller.abort();
    };
  }, [retryCount]);

  if (isLoading) {
    return (
      <Card
        padding="lg"
        role="status"
        aria-busy="true"
        className="animate-pulse space-y-5"
      >
        <p className="sr-only">Cargando preguntas del test vocacional...</p>
        <div className="h-3 w-full rounded-full bg-slate-200" />
        <div className="h-7 w-3/4 rounded bg-slate-200" />
        <div className="space-y-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <div key={index} className="h-12 w-full rounded-xl bg-slate-100" />
          ))}
        </div>
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card
        padding="lg"
        role="alert"
        className="space-y-4 border-red-200 bg-red-50/50"
      >
        <div>
          <h2 className="text-base font-bold text-navy-900">
            No pudimos cargar el test vocacional
          </h2>
          <p className="mt-1 text-sm text-red-700">{loadError}</p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={retryLoad}>
          Reintentar
        </Button>
      </Card>
    );
  }

  if (questions.length === 0) {
    return (
      <Card padding="lg">
        <p className="text-sm text-ink-secondary">
          No hay preguntas disponibles en este momento.
        </p>
      </Card>
    );
  }

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];
  const selectedOptionId = answersByQuestion[currentQuestion.id];
  const answeredCount = Object.keys(answersByQuestion).length;
  const progressPercent = Math.round(
    ((currentIndex + 1) / totalQuestions) * 100,
  );
  const isLastQuestion = currentIndex === totalQuestions - 1;

  const handleSelectOption = (optionId: number) => {
    setSubmitError(null);
    setRequiresAuth(false);
    setAnswersByQuestion((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));
  };

  const handleNext = () => {
    if (selectedOptionId === undefined) {
      setSubmitError("Selecciona una opción antes de continuar.");
      return;
    }
    setSubmitError(null);
    setCurrentIndex((index) => Math.min(totalQuestions - 1, index + 1));
  };

  const handlePrevious = () => {
    setSubmitError(null);
    setCurrentIndex((index) => Math.max(0, index - 1));
  };

  const handleSubmit = async () => {
    if (selectedOptionId === undefined) {
      setSubmitError("Selecciona una opción antes de ver tus resultados.");
      return;
    }

    const unansweredIndex = questions.findIndex(
      (question) => answersByQuestion[question.id] === undefined,
    );
    if (unansweredIndex !== -1) {
      setCurrentIndex(unansweredIndex);
      setSubmitError(`Aún falta responder la pregunta ${unansweredIndex + 1}.`);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setRequiresAuth(false);

    try {
      const answers = questions.map((question) => ({
        questionId: question.id,
        optionId: answersByQuestion[question.id],
      }));
      const attempt = await submitTestAttempt({ answers });
      saveLatestAttempt(attempt);
      router.push("/test/resultado");
    } catch (error) {
      if (isApiError(error) && error.status === 401) {
        setRequiresAuth(true);
        setSubmitError(
          "Inicia sesión con tu cuenta de estudiante para guardar y calcular tus resultados.",
        );
      } else if (isApiError(error)) {
        setSubmitError(error.message);
      } else {
        setSubmitError(
          "No fue posible enviar tus respuestas. Intenta nuevamente.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card padding="lg" className="space-y-6">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
          <span className="font-semibold text-navy-900">
            Pregunta {currentIndex + 1} de {totalQuestions}
          </span>
          <div className="flex items-center gap-2">
            <Badge variant="neutral">{currentQuestion.code}</Badge>
            <span>
              {progressPercent}% · {answeredCount} respondidas
            </span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Progreso del test vocacional"
          aria-valuemin={1}
          aria-valuemax={totalQuestions}
          aria-valuenow={currentIndex + 1}
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-mint-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-mint-600">
          ¿Qué tanto te gusta...?
        </p>
        <h2 className="text-xl font-bold text-navy-900 sm:text-2xl">
          {currentQuestion.text}
        </h2>
      </div>

      <div
        role="radiogroup"
        aria-label={`Opciones para: ${currentQuestion.text}`}
        className="space-y-2.5"
      >
        {currentQuestion.options.map((option) => {
          const isSelected = selectedOptionId === option.id;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelectOption(option.id)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900 ${
                isSelected
                  ? "border-mint-600 bg-mint-50 font-semibold text-navy-900"
                  : "border-border-subtle bg-surface-card text-ink-primary hover:bg-surface-page"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  isSelected
                    ? "border-mint-600 bg-mint-600"
                    : "border-slate-300 bg-white"
                }`}
                aria-hidden="true"
              >
                {isSelected ? (
                  <span className="h-2 w-2 rounded-full bg-white" />
                ) : null}
              </span>
              <span>{option.text}</span>
            </button>
          );
        })}
      </div>

      {submitError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <p>{submitError}</p>
          {requiresAuth ? (
            <Link
              href="/login?redirect=%2Ftest"
              className="mt-1 inline-block font-semibold underline"
            >
              Ir a iniciar sesión
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
        <Button
          type="button"
          variant="secondary"
          disabled={currentIndex === 0 || isSubmitting}
          onClick={handlePrevious}
        >
          Anterior
        </Button>

        {isLastQuestion ? (
          <Button type="button" disabled={isSubmitting} onClick={handleSubmit}>
            {isSubmitting ? "Calculando perfil..." : "Ver mis resultados"}
          </Button>
        ) : (
          <Button type="button" onClick={handleNext}>
            Siguiente
          </Button>
        )}
      </div>
    </Card>
  );
}
