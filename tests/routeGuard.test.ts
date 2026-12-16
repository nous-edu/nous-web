import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createUnsignedJwt } from "../src/shared/api/jwt";
import {
  evaluateRouteAccess,
  getRequiredRoleForPath,
  sanitizeRedirectPath,
} from "../src/shared/api/routeGuard";

function makeToken(role: "Student" | "University" | "Admin", offsetSec = 3600) {
  const exp = Math.floor(Date.now() / 1000) + offsetSec;
  return createUnsignedJwt({
    sub: "6f1c2d3e-0000-4000-8000-000000000001",
    email: "user@nous.edu.co",
    fullName: "Usuario Nous",
    role,
    exp,
  });
}

describe("routeGuard", () => {
  it("identifica el rol requerido por prefijo de ruta", () => {
    assert.equal(getRequiredRoleForPath("/universidad"), "University");
    assert.equal(
      getRequiredRoleForPath("/universidad/programas"),
      "University",
    );
    assert.equal(getRequiredRoleForPath("/admin"), "Admin");
    assert.equal(getRequiredRoleForPath("/admin/universidades"), "Admin");
    assert.equal(getRequiredRoleForPath("/universidades"), null);
    assert.equal(getRequiredRoleForPath("/buscar"), null);
    assert.equal(getRequiredRoleForPath("/"), null);
  });

  it("previene open redirects en sanitizeRedirectPath", () => {
    assert.equal(
      sanitizeRedirectPath("/universidad/programas?page=2"),
      "/universidad/programas?page=2",
    );
    assert.equal(sanitizeRedirectPath("https://evil.example/login"), "/");
    assert.equal(sanitizeRedirectPath("//evil.example"), "/");
    assert.equal(sanitizeRedirectPath(undefined, "/login"), "/login");
  });

  it("redirige a /login cuando no hay sesión o el token expiró", () => {
    const guestDecision = evaluateRouteAccess(
      "/universidad/dashboard",
      "?tab=resumen",
      undefined,
    );
    assert.deepEqual(guestDecision, {
      action: "redirect",
      destination: "/login?redirect=%2Funiversidad%2Fdashboard%3Ftab%3Dresumen",
      clearCookie: false,
    });

    const expiredToken = makeToken("Admin", -120);
    const expiredDecision = evaluateRouteAccess(
      "/admin/universidades",
      "",
      expiredToken,
    );
    assert.deepEqual(expiredDecision, {
      action: "redirect",
      destination: "/login?redirect=%2Fadmin%2Funiversidades",
      clearCookie: true,
    });
  });

  it("bloquea el acceso cuando el rol no coincide y permite el rol correcto", () => {
    const studentToken = makeToken("Student");
    const universityToken = makeToken("University");
    const adminToken = makeToken("Admin");

    assert.deepEqual(
      evaluateRouteAccess("/universidad/dashboard", "", studentToken),
      { action: "redirect", destination: "/", clearCookie: false },
    );
    assert.deepEqual(
      evaluateRouteAccess("/admin/usuarios", "", universityToken),
      { action: "redirect", destination: "/", clearCookie: false },
    );
    assert.deepEqual(
      evaluateRouteAccess("/universidad/dashboard", "", adminToken),
      { action: "redirect", destination: "/", clearCookie: false },
    );

    assert.deepEqual(
      evaluateRouteAccess("/universidad/programas", "", universityToken),
      { action: "allow" },
    );
    assert.deepEqual(
      evaluateRouteAccess("/admin/universidades", "", adminToken),
      { action: "allow" },
    );
    assert.deepEqual(evaluateRouteAccess("/buscar", "", undefined), {
      action: "allow",
    });
  });
});
