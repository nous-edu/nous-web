import assert from "node:assert/strict";
import { describe, it } from "vitest";
import type { SessionUser, UserRole } from "../src/types/api";
import {
  evaluateRouteAccess,
  getRequiredRoleForPath,
  sanitizeRedirectPath,
} from "../src/shared/api/routeGuard";

function makeUser(role: UserRole): SessionUser {
  return {
    id: "6f1c2d3e-0000-4000-8000-000000000001",
    email: "user@nous.edu.co",
    fullName: "Usuario Nous",
    role,
  };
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

  it("redirige a /login cuando no hay sesión o el token fue rechazado", () => {
    assert.deepEqual(
      evaluateRouteAccess("/universidad/dashboard", "?tab=resumen", null),
      {
        action: "redirect",
        destination:
          "/login?redirect=%2Funiversidad%2Fdashboard%3Ftab%3Dresumen",
        clearCookie: false,
      },
    );

    assert.deepEqual(
      evaluateRouteAccess("/admin/universidades", "", null, true),
      {
        action: "redirect",
        destination: "/login?redirect=%2Fadmin%2Funiversidades",
        clearCookie: true,
      },
    );
  });

  it("bloquea el acceso cuando el rol no coincide y permite el rol correcto", () => {
    const student = makeUser("Student");
    const university = makeUser("University");
    const admin = makeUser("Admin");

    assert.deepEqual(
      evaluateRouteAccess("/universidad/dashboard", "", student),
      { action: "redirect", destination: "/", clearCookie: false },
    );
    assert.deepEqual(evaluateRouteAccess("/admin/usuarios", "", university), {
      action: "redirect",
      destination: "/",
      clearCookie: false,
    });
    assert.deepEqual(evaluateRouteAccess("/universidad/dashboard", "", admin), {
      action: "redirect",
      destination: "/",
      clearCookie: false,
    });

    assert.deepEqual(
      evaluateRouteAccess("/universidad/programas", "", university),
      { action: "allow" },
    );
    assert.deepEqual(evaluateRouteAccess("/admin/universidades", "", admin), {
      action: "allow",
    });
    assert.deepEqual(evaluateRouteAccess("/buscar", "", null), {
      action: "allow",
    });
  });
});
