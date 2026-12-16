import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createUnsignedJwt,
  decodeJwtPayload,
  getSessionUserFromToken,
  getTokenMaxAgeSeconds,
  isTokenExpired,
} from "../src/shared/api/jwt";

describe("jwt helpers", () => {
  it("decodifica claims UTF-8 y extrae un usuario Student vigente", () => {
    const now = 1_800_000_000;
    const token = createUnsignedJwt({
      sub: "6f1c2d3e-0000-4000-8000-000000000001",
      email: "ana.perez@correo.com",
      fullName: "Ana Pérez",
      role: "Student",
      city: "Medellín",
      exp: now + 3600,
    });

    const claims = decodeJwtPayload(token);
    if (!claims) {
      assert.fail("Se esperaba un payload JWT decodificado");
    }
    assert.equal(claims.fullName, "Ana Pérez");
    assert.equal(isTokenExpired(claims, now), false);

    const user = getSessionUserFromToken(token, now);
    assert.deepEqual(user, {
      id: "6f1c2d3e-0000-4000-8000-000000000001",
      email: "ana.perez@correo.com",
      fullName: "Ana Pérez",
      role: "Student",
      city: "Medellín",
    });
  });

  it("soporta claims estándar de ASP.NET Identity", () => {
    const now = 1_800_000_000;
    const token = createUnsignedJwt({
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier":
        "u-123",
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress":
        "admisiones@uni.edu.co",
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name":
        "Universidad Demo",
      "http://schemas.microsoft.com/ws/2008/06/identity/claims/role":
        "University",
      exp: now + 600,
    });

    const user = getSessionUserFromToken(token, now);
    assert.deepEqual(user, {
      id: "u-123",
      email: "admisiones@uni.edu.co",
      fullName: "Universidad Demo",
      role: "University",
    });
  });

  it("rechaza tokens expirados, malformados o con rol inválido", () => {
    const now = 1_800_000_000;

    assert.equal(decodeJwtPayload("no-es-jwt"), null);
    assert.equal(getSessionUserFromToken(undefined, now), null);

    const expiredToken = createUnsignedJwt({
      sub: "u-1",
      email: "a@b.com",
      role: "Student",
      exp: now - 1,
    });
    assert.equal(getSessionUserFromToken(expiredToken, now), null);

    const invalidRoleToken = createUnsignedJwt({
      sub: "u-1",
      email: "a@b.com",
      role: "Guest",
      exp: now + 1000,
    });
    assert.equal(getSessionUserFromToken(invalidRoleToken, now), null);
  });

  it("calcula maxAge desde expiresAt o desde exp", () => {
    const nowMs = 1_800_000_000_000;
    const token = createUnsignedJwt({
      sub: "u-1",
      email: "a@b.com",
      role: "Admin",
      exp: 1_800_007_200,
    });

    assert.equal(getTokenMaxAgeSeconds(token, undefined, nowMs), 7200);
    assert.equal(
      getTokenMaxAgeSeconds(token, "2027-01-01T00:00:00Z", 0) > 0,
      true,
    );
    assert.equal(
      getTokenMaxAgeSeconds(token, "2020-01-01T00:00:00Z", nowMs),
      0,
    );
  });
});
