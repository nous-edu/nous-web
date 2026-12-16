import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ApiError,
  buildRequestUrl,
  httpClient,
  isApiError,
} from "../src/shared/api/httpClient";

describe("httpClient", () => {
  it("construye URLs por servicio y serializa query params definidos", () => {
    const url = buildRequestUrl("/api/programs", {
      service: "core",
      params: {
        city: "Medellín",
        page: 1,
        empty: "",
        ignored: undefined,
      },
    });
    assert.equal(
      url,
      "http://localhost:5080/api/programs?city=Medell%C3%ADn&page=1",
    );

    const recUrl = buildRequestUrl("api/test/questions", {
      service: "recommender",
    });
    assert.equal(recUrl, "http://localhost:8081/api/test/questions");

    const internalUrl = buildRequestUrl("/api/auth/login", { internal: true });
    assert.equal(internalUrl, "/api/auth/login");
  });

  it("adjunta Authorization Bearer y serializa JSON automáticamente", async () => {
    let capturedUrl = "";
    let capturedInit: RequestInit | undefined;

    const mockFetch: typeof fetch = async (input, init) => {
      capturedUrl = String(input);
      capturedInit = init;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    const result = await httpClient.post<{ ok: boolean }>(
      "/api/me/favorites",
      { programId: "p-1" },
      { token: "jwt-token-123", fetchImpl: mockFetch },
    );

    assert.deepEqual(result, { ok: true });
    assert.equal(capturedUrl, "http://localhost:5080/api/me/favorites");
    assert.equal(capturedInit?.method, "POST");
    assert.equal(capturedInit?.body, JSON.stringify({ programId: "p-1" }));

    const headers = new Headers(capturedInit?.headers);
    assert.equal(headers.get("Authorization"), "Bearer jwt-token-123");
    assert.equal(headers.get("Content-Type"), "application/json");
  });

  it("maneja respuestas 204 No Content sin error de parseo", async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(null, { status: 204 });

    const result = await httpClient.delete<void>("/api/me/favorites/p-1", {
      token: "jwt-token-123",
      fetchImpl: mockFetch,
    });

    assert.equal(result, undefined);
  });

  it("normaliza errores ProblemDetails con validaciones de campos", async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          status: 400,
          type: "validation_error",
          title: "Datos inválidos",
          errors: {
            Email: ["El correo no es válido"],
          },
        }),
        {
          status: 400,
          headers: { "content-type": "application/problem+json" },
        },
      );

    await assert.rejects(
      () =>
        httpClient.post(
          "/api/auth/login",
          { email: "bad" },
          { fetchImpl: mockFetch },
        ),
      (error: unknown) => {
        assert.equal(isApiError(error), true);
        if (!(error instanceof ApiError)) {
          assert.fail("Se esperaba una instancia de ApiError");
        }
        assert.equal(error.status, 400);
        assert.equal(error.type, "validation_error");
        assert.equal(error.title, "Datos inválidos");
        assert.deepEqual(error.fieldErrors, {
          email: "El correo no es válido",
        });
        return true;
      },
    );
  });

  it("normaliza fallos de red como ApiError status 0", async () => {
    const mockFetch: typeof fetch = async () => {
      throw new TypeError("fetch failed");
    };

    await assert.rejects(
      () => httpClient.get("/api/careers", { fetchImpl: mockFetch }),
      (error: unknown) => {
        if (!(error instanceof ApiError)) {
          assert.fail("Se esperaba una instancia de ApiError");
        }
        assert.equal(error.status, 0);
        assert.equal(error.type, "network_error");
        return true;
      },
    );
  });
});
