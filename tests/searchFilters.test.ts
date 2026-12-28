import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { ApiError } from "@/shared/api";
import { searchPrograms } from "@/features/search/api";
import {
  buildProgramsApiParams,
  buildProgramsSearchParams,
  countActiveFilters,
  formatCop,
  parseProgramFilters,
} from "@/features/search/filters";

describe("program search filters & URL helpers", () => {
  it("parsea filtros válidos desde la URL incluyendo ?city= y compatibilidad con ?ciudad=", () => {
    const parsed = parseProgramFilters(
      new URLSearchParams(
        "q=Ingenier%C3%ADa&city=Medell%C3%ADn&modality=Presencial&type=Privada&level=Profesional&maxCost=8000000&sort=cost_asc&page=2",
      ),
    );

    assert.deepEqual(parsed, {
      q: "Ingeniería",
      city: "Medellín",
      modality: "Presencial",
      type: "Privada",
      level: "Profesional",
      maxCost: 8000000,
      sort: "cost_asc",
      page: 2,
    });

    const fromLegacyCity = parseProgramFilters({ ciudad: "medellin" });
    assert.equal(fromLegacyCity.city, "Medellín");
    assert.equal(fromLegacyCity.page, 1);
  });

  it("descarta valores inválidos en enumeraciones, costo y página", () => {
    const parsed = parseProgramFilters({
      modality: "Teleportacion",
      type: "Mixta",
      level: "Doctorado",
      maxCost: "-500",
      sort: "random",
      page: "0",
    });

    assert.deepEqual(parsed, {
      sort: "relevance",
      page: 1,
    });
  });

  it("construye query params limpios omitiendo defaults", () => {
    const params = buildProgramsSearchParams({
      q: "Sistemas",
      city: "Bogotá",
      modality: "Virtual",
      sort: "relevance",
      page: 1,
    });

    assert.equal(
      params.toString(),
      "q=Sistemas&city=Bogot%C3%A1&modality=Virtual",
    );

    const apiParams = buildProgramsApiParams({
      city: "Cali",
      type: "Publica",
      maxCost: 5000000,
      sort: "cost_asc",
      page: 2,
      pageSize: 6,
    });

    assert.deepEqual(apiParams, {
      q: undefined,
      careerId: undefined,
      city: "Cali",
      modality: undefined,
      type: "Publica",
      level: undefined,
      maxCost: 5000000,
      sort: "cost_asc",
      page: 2,
      pageSize: 6,
    });
  });

  it("cuenta filtros activos y formatea dinero COP", () => {
    assert.equal(
      countActiveFilters({
        q: "Psicología",
        city: "Medellín",
        type: "Privada",
        maxCost: 8000000,
        page: 2,
      }),
      3,
    );

    assert.equal(formatCop(0), "Pública, según PBM");
    assert.match(formatCop(7850000), /7\.850\.000/);
  });
});

describe("searchPrograms API & mocks", () => {
  it("filtra, ordena y pagina programas simulados", async () => {
    const page1 = await searchPrograms(
      { page: 1, pageSize: 5 },
      { useMocks: true },
    );
    const page2 = await searchPrograms(
      { page: 2, pageSize: 5 },
      { useMocks: true },
    );

    assert.equal(page1.items.length, 5);
    assert.equal(page1.totalPages, 3);
    assert.equal(page2.page, 2);
    assert.notEqual(page1.items[0].id, page2.items[0].id);

    const filtered = await searchPrograms(
      {
        city: "Medellín",
        type: "Publica",
        maxCost: 2000000,
      },
      { useMocks: true },
    );
    assert.equal(filtered.items.length, 1);
    assert.equal(filtered.items[0].university.name, "Universidad de Antioquia");

    const sortedByCostDesc = await searchPrograms(
      { sort: "cost_desc", pageSize: 20 },
      { useMocks: true },
    );
    assert.ok(
      sortedByCostDesc.items[0].costPerSemester >=
        sortedByCostDesc.items[1].costPerSemester,
    );
  });

  it("llama GET /api/programs con httpClient cuando los mocks están desactivados", async () => {
    let calledUrl = "";
    const mockFetch: typeof fetch = async (input) => {
      calledUrl = String(input);
      return new Response(
        JSON.stringify({
          items: [],
          page: 2,
          pageSize: 6,
          totalItems: 0,
          totalPages: 0,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    };

    const result = await searchPrograms(
      {
        city: "Medellín",
        modality: "Hibrido",
        type: "Privada",
        level: "Profesional",
        maxCost: 8000000,
        sort: "cost_asc",
        page: 2,
        pageSize: 6,
      },
      { useMocks: false, fetchImpl: mockFetch },
    );

    assert.equal(result.page, 2);
    assert.match(calledUrl, /\/api\/programs\?/);
    assert.match(calledUrl, /city=Medell%C3%ADn/);
    assert.match(calledUrl, /modality=Hibrido/);
    assert.match(calledUrl, /type=Privada/);
    assert.match(calledUrl, /level=Profesional/);
    assert.match(calledUrl, /maxCost=8000000/);
    assert.match(calledUrl, /sort=cost_asc/);
    assert.match(calledUrl, /page=2/);
  });

  it("propaga ApiError cuando GET /api/programs responde con ProblemDetails", async () => {
    const failingFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          status: 500,
          type: "internal_error",
          title: "Error consultando programas.",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/problem+json" },
        },
      );

    await assert.rejects(
      () =>
        searchPrograms(
          { page: 1 },
          { useMocks: false, fetchImpl: failingFetch },
        ),
      (error: unknown) => {
        if (!(error instanceof ApiError)) {
          assert.fail("Se esperaba ApiError");
        }
        assert.equal(error.status, 500);
        assert.equal(error.type, "internal_error");
        assert.equal(error.message, "Error consultando programas.");
        return true;
      },
    );
  });
});
