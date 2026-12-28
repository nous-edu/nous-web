import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import type { AuthSessionResult } from "@/features/auth/types";
import {
  login,
  registerStudent,
  registerUniversity,
} from "@/features/auth/api";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { RegisterStudentForm } from "@/features/auth/components/RegisterStudentForm";
import { RegisterUniversityForm } from "@/features/auth/components/RegisterUniversityForm";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));
vi.mock("@/features/auth/api", () => ({
  login: vi.fn(),
  registerStudent: vi.fn(),
  registerUniversity: vi.fn(),
}));

const studentSession: AuthSessionResult = {
  user: {
    id: "student-1",
    email: "ana@example.com",
    fullName: "Ana Pérez",
    role: "Student",
    city: "Medellín",
  },
};

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("formularios de autenticación", () => {
  it("valida los campos requeridos de login antes de enviar", async () => {
    render(<LoginForm />);
    await userEvent.click(
      screen.getByRole("button", { name: "Iniciar sesión" }),
    );

    expect(
      await screen.findByText("Ingresa tu correo electrónico."),
    ).toBeInTheDocument();
    expect(screen.getByText("Ingresa tu contraseña.")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("envía login válido y muestra el usuario autenticado", async () => {
    vi.mocked(login).mockResolvedValue(studentSession);
    render(<LoginForm />);
    await userEvent.type(
      screen.getByLabelText("Correo electrónico"),
      "ana@example.com",
    );
    await userEvent.type(screen.getByLabelText("Contraseña"), "secreto123");
    await userEvent.click(
      screen.getByRole("button", { name: "Iniciar sesión" }),
    );

    expect(
      await screen.findByText("¡Bienvenido, Ana Pérez!"),
    ).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith(
      {
        email: "ana@example.com",
        password: "secreto123",
      },
      expect.any(Object),
    );
    expect(router.push).toHaveBeenCalledWith("/");
  });

  it("muestra el error de contraseñas distintas en registro de estudiante", async () => {
    render(<RegisterStudentForm />);
    await userEvent.type(screen.getByLabelText("Nombre completo"), "Ana Pérez");
    await userEvent.type(
      screen.getByLabelText("Correo electrónico"),
      "ana@example.com",
    );
    await userEvent.type(screen.getByLabelText("Contraseña"), "secreto123");
    await userEvent.type(
      screen.getByLabelText("Confirmar contraseña"),
      "otra12345",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Crear mi cuenta" }),
    );

    expect(
      await screen.findByText("Las contraseñas no coinciden."),
    ).toBeInTheDocument();
    expect(registerStudent).not.toHaveBeenCalled();
  });

  it("envía un registro de estudiante válido y muestra confirmación", async () => {
    vi.mocked(registerStudent).mockResolvedValue(studentSession);
    render(<RegisterStudentForm />);
    await userEvent.type(screen.getByLabelText("Nombre completo"), "Ana Pérez");
    await userEvent.type(
      screen.getByLabelText("Correo electrónico"),
      "ana@example.com",
    );
    await userEvent.type(screen.getByLabelText("Contraseña"), "secreto123");
    await userEvent.type(
      screen.getByLabelText("Confirmar contraseña"),
      "secreto123",
    );
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(
      screen.getByRole("button", { name: "Crear mi cuenta" }),
    );

    expect(
      await screen.findByText("¡Bienvenido a Nous, Ana Pérez!"),
    ).toBeInTheDocument();
    expect(registerStudent).toHaveBeenCalled();
  });

  it("valida y envía el formulario de registro universitario", async () => {
    render(<RegisterUniversityForm />);
    await userEvent.click(
      screen.getByRole("button", {
        name: "Registrar universidad para aprobación",
      }),
    );
    expect(
      await screen.findByText("Ingresa el nombre de la institución."),
    ).toBeInTheDocument();
    expect(registerUniversity).not.toHaveBeenCalled();

    vi.mocked(registerUniversity).mockResolvedValue({
      user: { ...studentSession.user, role: "University" },
      university: {
        id: "university-1",
        ownerUserId: "owner-1",
        name: "Universidad Nous",
        nit: "890980040-1",
        type: "Privada",
        city: "Medellín",
        website: "https://nous.edu.co",
        highQualityAccreditation: false,
        status: "Pending",
      },
      message: "Solicitud recibida",
    });
    await userEvent.type(
      screen.getByLabelText("Nombre de la institución"),
      "Universidad Nous",
    );
    await userEvent.type(screen.getByLabelText("NIT"), "890980040-1");
    await userEvent.type(
      screen.getByLabelText("Sitio web"),
      "https://nous.edu.co",
    );
    await userEvent.type(
      screen.getByLabelText("Nombre del responsable"),
      "Ana Pérez",
    );
    await userEvent.type(
      screen.getByLabelText("Correo institucional"),
      "ana@example.com",
    );
    await userEvent.type(screen.getByLabelText("Contraseña"), "secreto123");
    await userEvent.type(
      screen.getByLabelText("Confirmar contraseña"),
      "secreto123",
    );
    await userEvent.click(
      screen.getByRole("button", {
        name: "Registrar universidad para aprobación",
      }),
    );

    expect(
      await screen.findByText("Solicitud recibida para Universidad Nous"),
    ).toBeInTheDocument();
    expect(registerUniversity).toHaveBeenCalled();
  });
});
