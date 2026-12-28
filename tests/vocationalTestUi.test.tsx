import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "@/shared/api";
import {
  getMyTestAttempts,
  getTestQuestions,
  submitTestAttempt,
} from "@/features/vocational-test/api";
import { RiasecChart } from "@/features/vocational-test/components/RiasecChart";
import { TestResultsView } from "@/features/vocational-test/components/TestResultsView";
import { VocationalTestWizard } from "@/features/vocational-test/components/VocationalTestWizard";
import { LATEST_ATTEMPT_STORAGE_KEY } from "@/features/vocational-test/constants";
import { TEST_QUESTION_MOCKS } from "@/features/vocational-test/mocks/testMocks";
import type { TestAttemptResponse } from "@/features/vocational-test/types";

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("@/features/vocational-test/api", () => ({
  getTestQuestions: vi.fn(),
  submitTestAttempt: vi.fn(),
  getMyTestAttempts: vi.fn(),
}));

const SAMPLE_ATTEMPT: TestAttemptResponse = {
  id: "f0000000-0000-4000-8000-000000000700",
  createdAt: "2026-12-14T16:00:00Z",
  scores: { R: 14, I: 22, A: 6, S: 9, E: 7, C: 8 },
  topAreas: ["I", "R"],
  recommendedCareers: [
    {
      careerId: "a1b2c3d4-0000-4000-8000-000000000010",
      name: "Ingeniería de Sistemas",
      slug: "ingenieria-de-sistemas",
      riasecCodes: "IR",
      affinity: 0.81,
    },
  ],
};

beforeEach(() => {
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("VocationalTestWizard", () => {
  it("avanza paso a paso actualizando la barra de progreso y envía las respuestas", async () => {
    vi.mocked(getTestQuestions).mockResolvedValue(
      TEST_QUESTION_MOCKS.slice(0, 2),
    );
    vi.mocked(submitTestAttempt).mockResolvedValue(SAMPLE_ATTEMPT);

    render(<VocationalTestWizard />);

    expect(await screen.findByText("Pregunta 1 de 2")).toBeInTheDocument();
    expect(screen.getByText("¿Qué tanto te gusta...?")).toBeInTheDocument();

    // No deja avanzar sin elegir respuesta
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(
      screen.getByText("Selecciona una opción antes de continuar."),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("radio", { name: "Me gusta" }));
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(screen.getByText("Pregunta 2 de 2")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "2",
    );

    await userEvent.click(
      screen.getByRole("radio", { name: "Me gusta mucho" }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Ver mis resultados" }),
    );

    expect(submitTestAttempt).toHaveBeenCalledWith({
      answers: [
        { questionId: 1, optionId: 14 },
        { questionId: 2, optionId: 25 },
      ],
    });
    expect(router.push).toHaveBeenCalledWith("/test/resultado");
    expect(
      window.sessionStorage.getItem(LATEST_ATTEMPT_STORAGE_KEY),
    ).toBeTruthy();
  });

  it("muestra aviso para iniciar sesión si POST /api/test/attempts responde 401", async () => {
    vi.mocked(getTestQuestions).mockResolvedValue(
      TEST_QUESTION_MOCKS.slice(0, 1),
    );
    vi.mocked(submitTestAttempt).mockRejectedValue(
      new ApiError({
        status: 401,
        type: "unauthorized",
        title: "Inicia sesión para continuar",
      }),
    );

    render(<VocationalTestWizard />);

    await screen.findByText("Pregunta 1 de 1");
    await userEvent.click(screen.getByRole("radio", { name: "Me gusta" }));
    await userEvent.click(
      screen.getByRole("button", { name: "Ver mis resultados" }),
    );

    expect(
      await screen.findByText(
        "Inicia sesión con tu cuenta de estudiante para guardar y calcular tus resultados.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ir a iniciar sesión" }),
    ).toBeInTheDocument();
  });
});

describe("RiasecChart & TestResultsView", () => {
  it("renderiza el gráfico SVG RIASEC accesible con las 6 dimensiones", () => {
    render(
      <RiasecChart
        scores={SAMPLE_ATTEMPT.scores}
        topAreas={SAMPLE_ATTEMPT.topAreas}
      />,
    );

    expect(screen.getByRole("img")).toBeInTheDocument();
    expect(screen.getByText("Investigador (I)")).toBeInTheDocument();
    expect(screen.getByText("Realista (R)")).toBeInTheDocument();
    expect(screen.getByText("22 / 24")).toBeInTheDocument();
  });

  it("muestra áreas principales, gráfico y carreras recomendadas desde sessionStorage", async () => {
    window.sessionStorage.setItem(
      LATEST_ATTEMPT_STORAGE_KEY,
      JSON.stringify(SAMPLE_ATTEMPT),
    );

    render(<TestResultsView />);

    expect(
      await screen.findByText("Investigador (I) · Realista (R)"),
    ).toBeInTheDocument();
    expect(screen.getByText("Ingeniería de Sistemas")).toBeInTheDocument();
    expect(screen.getByText("81% de afinidad")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver carrera" })).toHaveAttribute(
      "href",
      "/carreras/ingenieria-de-sistemas",
    );
  });

  it("muestra estado vacío cuando no hay resultados previos", async () => {
    vi.mocked(getMyTestAttempts).mockResolvedValue([]);

    render(<TestResultsView />);

    expect(
      await screen.findByText("Aún no tienes resultados del test vocacional"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Comenzar test vocacional" }),
    ).toHaveAttribute("href", "/test");
  });
});
