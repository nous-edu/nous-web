import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "@/shared/api";
import {
  addFavoriteProgram,
  removeFavoriteProgram,
  submitInfoRequest,
} from "@/features/programs/api";
import { CareerDetailView } from "@/features/programs/components/CareerDetailView";
import { FavoriteButton } from "@/features/programs/components/FavoriteButton";
import { InfoRequestModal } from "@/features/programs/components/InfoRequestModal";
import { ProgramDetailView } from "@/features/programs/components/ProgramDetailView";
import {
  CAREER_DETAIL_MOCKS,
  PROGRAM_DETAIL_MOCKS,
} from "@/features/programs/mocks/programDetailMocks";
import { UniversityDetailView } from "@/features/universities/components/UniversityDetailView";
import { UNIVERSITY_DETAIL_MOCKS } from "@/features/universities/mocks/universityDetailMocks";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("@/features/programs/api", () => ({
  submitInfoRequest: vi.fn(),
  addFavoriteProgram: vi.fn(),
  removeFavoriteProgram: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

describe("detail views", () => {
  it("renderiza detalle de carrera con perfil de egreso, campo laboral y universidades", () => {
    render(<CareerDetailView career={CAREER_DETAIL_MOCKS[0]} />);

    expect(
      screen.getByRole("heading", { name: "Ingeniería de Sistemas" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Perfil de egreso")).toBeInTheDocument();
    expect(screen.getByText("Campo laboral")).toBeInTheDocument();
    expect(screen.getByText("Universidad de Ejemplo")).toBeInTheDocument();
  });

  it("renderiza detalle de programa con duración, costo, modalidad, requisitos, pensum y acciones", () => {
    render(
      <ProgramDetailView
        program={PROGRAM_DETAIL_MOCKS[0]}
        career={CAREER_DETAIL_MOCKS[0]}
      />,
    );

    expect(screen.getByText("10 semestres")).toBeInTheDocument();
    expect(screen.getAllByText(/7\.850\.000/).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText("Prueba Saber 11 y entrevista."),
    ).toBeInTheDocument();
    expect(screen.getByText("Perfil de egreso")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Solicitar información" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Guardar en favoritos" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ver pensum" }),
    ).toBeInTheDocument();
  });

  it("renderiza perfil público de universidad con insignia Verificada y programas", () => {
    render(<UniversityDetailView university={UNIVERSITY_DETAIL_MOCKS[0]} />);

    expect(
      screen.getByRole("heading", { name: "Universidad de Ejemplo" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Verificada")).toBeInTheDocument();
    expect(screen.getByText("Ingeniería de Sistemas")).toBeInTheDocument();
    expect(screen.getByText("Ingeniería Industrial")).toBeInTheDocument();
  });
});

describe("InfoRequestModal & FavoriteButton", () => {
  it("valida teléfono y mensaje y envía la solicitud con confirmación", async () => {
    vi.mocked(submitInfoRequest).mockResolvedValue({
      id: "e0000000-0000-4000-8000-000000000500",
      programId: "d0000000-0000-4000-8000-000000000100",
      programTitle: "Ingeniería de Sistemas",
      studentName: "Ana Pérez",
      studentEmail: "ana.perez@correo.com",
      message: "Quisiera saber si hay becas para este programa.",
      phone: "3001234567",
      status: "New",
      createdAt: "2026-12-14T15:30:00Z",
    });

    render(
      <InfoRequestModal
        programId="d0000000-0000-4000-8000-000000000100"
        programTitle="Ingeniería de Sistemas"
        universityName="Universidad de Ejemplo"
        open
        onClose={vi.fn()}
      />,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Enviar solicitud" }),
    );
    expect(
      await screen.findByText(
        "Ingresa un número de teléfono válido (7 a 10 dígitos).",
      ),
    ).toBeInTheDocument();
    expect(submitInfoRequest).not.toHaveBeenCalled();

    await userEvent.type(
      screen.getByLabelText("Teléfono de contacto"),
      "3001234567",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Enviar solicitud" }),
    );

    expect(await screen.findByText("¡Solicitud enviada!")).toBeInTheDocument();
    expect(submitInfoRequest).toHaveBeenCalledOnce();
  });

  it("muestra aviso para iniciar sesión si el backend responde 401", async () => {
    vi.mocked(submitInfoRequest).mockRejectedValue(
      new ApiError({
        status: 401,
        type: "unauthorized",
        title: "Inicia sesión para continuar",
      }),
    );

    render(
      <InfoRequestModal
        programId="d0000000-0000-4000-8000-000000000100"
        programTitle="Ingeniería de Sistemas"
        universityName="Universidad de Ejemplo"
        open
        onClose={vi.fn()}
      />,
    );

    await userEvent.type(
      screen.getByLabelText("Teléfono de contacto"),
      "3001234567",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Enviar solicitud" }),
    );

    expect(
      await screen.findByText(
        "Inicia sesión con tu cuenta de estudiante para enviar la solicitud.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ir a iniciar sesión" }),
    ).toBeInTheDocument();
  });

  it("alterna favorito llamando add y remove", async () => {
    vi.mocked(addFavoriteProgram).mockResolvedValue();
    vi.mocked(removeFavoriteProgram).mockResolvedValue();

    render(<FavoriteButton programId="d0000000-0000-4000-8000-000000000100" />);

    const button = screen.getByRole("button", {
      name: "Guardar en favoritos",
    });
    await userEvent.click(button);
    expect(addFavoriteProgram).toHaveBeenCalledWith(
      "d0000000-0000-4000-8000-000000000100",
    );
    expect(
      await screen.findByRole("button", { name: "Guardado en favoritos" }),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Guardado en favoritos" }),
    );
    expect(removeFavoriteProgram).toHaveBeenCalledWith(
      "d0000000-0000-4000-8000-000000000100",
    );
  });
});
