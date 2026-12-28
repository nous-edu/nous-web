import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Filters } from "@/features/search/components/Filters";
import { ResultsList } from "@/features/search/components/ResultsList";
import { PROGRAM_MOCKS } from "@/features/search/mocks/programMocks";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

afterEach(() => {
  cleanup();
});

describe("Filters", () => {
  it("notifica cambios en ciudad, modalidad, tipo, nivel y costo reiniciando a página 1", async () => {
    const onChange = vi.fn();
    const onReset = vi.fn();

    render(
      <Filters
        filters={{ q: "Ingeniería", page: 3, sort: "relevance" }}
        onChange={onChange}
        onReset={onReset}
      />,
    );

    await userEvent.selectOptions(screen.getByLabelText("Ciudad"), "Medellín");
    expect(onChange).toHaveBeenLastCalledWith({
      q: "Ingeniería",
      city: "Medellín",
      page: 1,
      sort: "relevance",
    });

    await userEvent.selectOptions(
      screen.getByLabelText("Modalidad"),
      "Virtual",
    );
    expect(onChange).toHaveBeenLastCalledWith({
      q: "Ingeniería",
      modality: "Virtual",
      page: 1,
      sort: "relevance",
    });

    await userEvent.selectOptions(
      screen.getByLabelText("Tipo de universidad"),
      "Publica",
    );
    expect(onChange).toHaveBeenLastCalledWith({
      q: "Ingeniería",
      type: "Publica",
      page: 1,
      sort: "relevance",
    });

    await userEvent.selectOptions(screen.getByLabelText("Nivel"), "Tecnologo");
    expect(onChange).toHaveBeenLastCalledWith({
      q: "Ingeniería",
      level: "Tecnologo",
      page: 1,
      sort: "relevance",
    });

    await userEvent.selectOptions(
      screen.getByLabelText("Costo máximo / semestre"),
      "5000000",
    );
    expect(onChange).toHaveBeenLastCalledWith({
      q: "Ingeniería",
      maxCost: 5000000,
      page: 1,
      sort: "relevance",
    });
  });

  it("muestra chips de filtros activos y permite limpiarlos", async () => {
    const onChange = vi.fn();
    const onReset = vi.fn();

    render(
      <Filters
        filters={{ city: "Bogotá", modality: "Hibrido", page: 1 }}
        onChange={onChange}
        onReset={onReset}
      />,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Quitar filtro Ciudad: Bogotá" }),
    );
    expect(onChange).toHaveBeenCalledWith({
      city: undefined,
      modality: "Hibrido",
      page: 1,
    });

    await userEvent.click(
      screen.getByRole("button", { name: "Limpiar filtros" }),
    );
    expect(onReset).toHaveBeenCalledOnce();
  });
});

describe("ResultsList", () => {
  it("muestra estado de carga", () => {
    render(
      <ResultsList
        data={null}
        isLoading
        error={null}
        onPageChange={vi.fn()}
        onRetry={vi.fn()}
        onClearFilters={vi.fn()}
      />,
    );

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Cargando programas...")).toBeInTheDocument();
  });

  it("muestra estado de error y permite reintentar", async () => {
    const onRetry = vi.fn();

    render(
      <ResultsList
        data={null}
        isLoading={false}
        error="Error del servidor"
        onPageChange={vi.fn()}
        onRetry={onRetry}
        onClearFilters={vi.fn()}
      />,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Error del servidor")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("muestra estado vacío y botón para limpiar filtros", async () => {
    const onClearFilters = vi.fn();

    render(
      <ResultsList
        data={{
          items: [],
          page: 1,
          pageSize: 6,
          totalItems: 0,
          totalPages: 0,
        }}
        isLoading={false}
        error={null}
        onPageChange={vi.fn()}
        onRetry={vi.fn()}
        onClearFilters={onClearFilters}
      />,
    );

    expect(
      screen.getByText("No encontramos programas con esos filtros"),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Limpiar filtros" }),
    );
    expect(onClearFilters).toHaveBeenCalledOnce();
  });

  it("renderiza tarjetas con costo COP, PBM y dispara paginación", async () => {
    const onPageChange = vi.fn();

    render(
      <ResultsList
        data={{
          items: PROGRAM_MOCKS.slice(0, 2),
          page: 1,
          pageSize: 2,
          totalItems: 4,
          totalPages: 2,
        }}
        isLoading={false}
        error={null}
        query="Ingeniería de Sistemas"
        onPageChange={onPageChange}
        onRetry={vi.fn()}
        onClearFilters={vi.fn()}
      />,
    );

    expect(screen.getByText("4 programas encontrados")).toBeInTheDocument();
    expect(screen.getByText("Universidad de Ejemplo")).toBeInTheDocument();
    expect(screen.getByText("Universidad de Antioquia")).toBeInTheDocument();
    expect(screen.getByText("Pública, según PBM")).toBeInTheDocument();
    expect(screen.getByText(/7\.850\.000/)).toBeInTheDocument();
    expect(
      screen.getAllByText("Acreditación Alta Calidad").length,
    ).toBeGreaterThanOrEqual(1);

    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    await userEvent.click(screen.getByRole("button", { name: "Página 2" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
