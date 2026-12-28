import assert from "node:assert/strict";
import { beforeEach, describe, it } from "vitest";
import {
  addFavoriteProgram,
  getCareerDetail,
  getFavoriteProgramIds,
  getProgramDetail,
  removeFavoriteProgram,
  submitInfoRequest,
} from "@/features/programs/api";
import { resetMockFavorites } from "@/features/programs/mocks/programDetailMocks";
import { getUniversityDetail } from "@/features/universities/api";

describe("catalog detail APIs (mocks & HTTP contracts)", () => {
  beforeEach(() => {
    resetMockFavorites();
  });

  it("obtiene carrera, programa y universidad desde mocks del contrato", async () => {
    const career = await getCareerDetail("ingenieria-de-sistemas", {
      useMocks: true,
    });
    assert.ok(career);
    assert.equal(career.name, "Ingeniería de Sistemas");
    assert.ok(career.graduateProfile.length > 0);

    const program = await getProgramDetail(
      "d0000000-0000-4000-8000-000000000100",
      { useMocks: true },
    );
    assert.ok(program);
    assert.equal(program.costPerSemester, 7850000);
    assert.equal(program.sniesCode, "1234");

    const university = await getUniversityDetail(
      "c0000000-0000-4000-8000-000000000001",
      { useMocks: true },
    );
    assert.ok(university);
    assert.equal(university.name, "Universidad de Ejemplo");
    assert.equal(university.programs.length, 2);
  });

  it("devuelve null en HTTP 404 para carrera, programa y universidad", async () => {
    const notFoundFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          status: 404,
          type: "not_found",
          title: "El recurso no existe",
        }),
        {
          status: 404,
          headers: { "Content-Type": "application/problem+json" },
        },
      );

    assert.equal(
      await getCareerDetail("inexistente", {
        useMocks: false,
        fetchImpl: notFoundFetch,
      }),
      null,
    );
    assert.equal(
      await getProgramDetail("missing", {
        useMocks: false,
        fetchImpl: notFoundFetch,
      }),
      null,
    );
    assert.equal(
      await getUniversityDetail("missing", {
        useMocks: false,
        fetchImpl: notFoundFetch,
      }),
      null,
    );
  });

  it("envía solicitud de información a POST /api/programs/{id}/info-requests", async () => {
    let calledUrl = "";
    let calledMethod = "";
    let calledBody = "";

    const mockFetch: typeof fetch = async (input, init) => {
      calledUrl = String(input);
      calledMethod = init?.method ?? "";
      calledBody = String(init?.body ?? "");
      return new Response(
        JSON.stringify({
          id: "e0000000-0000-4000-8000-000000000500",
          programId: "d0000000-0000-4000-8000-000000000100",
          programTitle: "Ingeniería de Sistemas",
          studentName: "Ana Pérez",
          studentEmail: "ana.perez@correo.com",
          message: "Quisiera saber si hay becas para este programa.",
          phone: "3001234567",
          status: "New",
          createdAt: "2026-12-14T15:30:00Z",
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      );
    };

    const result = await submitInfoRequest(
      "d0000000-0000-4000-8000-000000000100",
      {
        message: "Quisiera saber si hay becas para este programa.",
        phone: "3001234567",
      },
      { useMocks: false, fetchImpl: mockFetch },
    );

    assert.equal(calledMethod, "POST");
    assert.match(
      calledUrl,
      /\/api\/programs\/d0000000-0000-4000-8000-000000000100\/info-requests$/,
    );
    assert.deepEqual(JSON.parse(calledBody), {
      message: "Quisiera saber si hay becas para este programa.",
      phone: "3001234567",
    });
    assert.equal(result.status, "New");
  });

  it("gestiona favoritos en memoria cuando mocks están activos", async () => {
    await addFavoriteProgram("d0000000-0000-4000-8000-000000000100", {
      useMocks: true,
    });
    assert.deepEqual(await getFavoriteProgramIds({ useMocks: true }), [
      "d0000000-0000-4000-8000-000000000100",
    ]);

    await removeFavoriteProgram("d0000000-0000-4000-8000-000000000100", {
      useMocks: true,
    });
    assert.deepEqual(await getFavoriteProgramIds({ useMocks: true }), []);
  });
});
