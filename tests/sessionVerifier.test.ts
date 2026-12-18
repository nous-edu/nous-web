// @vitest-environment node
import { createSecretKey } from "node:crypto";
import { SignJWT } from "jose";
import { afterEach, describe, expect, it } from "vitest";
import { createUnsignedJwt } from "../src/shared/api/jwt";
import { verifySessionUserFromToken } from "../src/shared/api/sessionVerifier";

const secret = "test-only-secret-that-is-not-used-outside-tests";
const secretKey = createSecretKey(Buffer.from(secret));
const sessionClaims = {
  sub: "test-user-id",
  email: "admin@nous.edu.co",
  fullName: "Admin de prueba",
  role: "Admin",
};

async function signedToken() {
  return new SignJWT(sessionClaims)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer("nous-api-core")
    .setExpirationTime("5m")
    .sign(secretKey);
}

afterEach(() => {
  delete process.env.JWT_SECRET;
});

describe("verifySessionUserFromToken", () => {
  it("acepta un JWT Admin con firma HS256 válida", async () => {
    const user = await verifySessionUserFromToken(await signedToken(), {
      jwtSecret: secret,
      useMocks: false,
      isProduction: false,
    });

    expect(user).toMatchObject({
      id: "test-user-id",
      email: "admin@nous.edu.co",
      role: "Admin",
    });
  });

  it("rechaza un JWT fabricado con role Admin y firma inválida", async () => {
    const token = await signedToken();
    const fabricated = `${token.slice(0, token.lastIndexOf(".") + 1)}fabricated`;

    await expect(
      verifySessionUserFromToken(fabricated, {
        jwtSecret: secret,
        useMocks: false,
        isProduction: false,
      }),
    ).resolves.toBeNull();
  });

  it("rechaza un JWT firmado con otra clave", async () => {
    const wrongKey = createSecretKey(Buffer.from("otra-clave-distinta-de-prueba"));
    const token = await new SignJWT(sessionClaims)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("5m")
      .sign(wrongKey);

    await expect(
      verifySessionUserFromToken(token, {
        jwtSecret: secret,
        useMocks: false,
        isProduction: false,
      }),
    ).resolves.toBeNull();
  });

  it("rechaza un JWT firmado con un issuer diferente", async () => {
    const token = await new SignJWT(sessionClaims)
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer("otro-emisor")
      .setExpirationTime("5m")
      .sign(secretKey);

    await expect(
      verifySessionUserFromToken(token, {
        jwtSecret: secret,
        useMocks: false,
        isProduction: false,
      }),
    ).resolves.toBeNull();
  });

  it("falla de forma segura cuando falta JWT_SECRET", async () => {
    await expect(
      verifySessionUserFromToken(await signedToken(), {
        jwtSecret: null,
        useMocks: false,
        isProduction: false,
      }),
    ).resolves.toBeNull();
  });

  it("permite JWT sin firma solo con mocks activos fuera de producción", async () => {
    const token = createUnsignedJwt({
      ...sessionClaims,
      exp: Math.floor(Date.now() / 1000) + 300,
    });

    await expect(
      verifySessionUserFromToken(token, {
        useMocks: true,
        isProduction: false,
      }),
    ).resolves.toMatchObject({ role: "Admin" });
  });

  it("no omite la firma en producción aunque los mocks estén activados", async () => {
    const token = createUnsignedJwt({
      ...sessionClaims,
      exp: Math.floor(Date.now() / 1000) + 300,
    });

    await expect(
      verifySessionUserFromToken(token, {
        useMocks: true,
        isProduction: true,
        jwtSecret: null,
      }),
    ).resolves.toBeNull();
  });
});
