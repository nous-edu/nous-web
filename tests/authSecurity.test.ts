import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
  AuthApiError,
  login,
  registerStudent,
  registerUniversity,
} from "../src/features/auth/api";
import { resetMockRegistrationStore } from "../src/features/auth/idempotency";
import {
  validateLogin,
  validateRegisterStudent,
  validateRegisterUniversity,
} from "../src/features/auth/validation";

describe("auth idempotency & SQL injection defense", () => {
  beforeEach(() => {
    resetMockRegistrationStore();
  });

  it("garantiza idempotencia al registrar estudiante dos veces con la misma llave", async () => {
    const payload = {
      fullName: "Ana Pérez",
      email: "ana.perez@correo.com",
      city: "Medellín",
      password: "Password123!",
      confirmPassword: "Password123!",
      acceptTerms: true,
    };

    const [first, second] = await Promise.all([
      registerStudent(payload, { idempotencyKey: "key-student-1" }),
      registerStudent(payload, { idempotencyKey: "key-student-1" }),
    ]);

    assert.deepEqual(first, second);

    await assert.rejects(
      () => registerStudent(payload, { idempotencyKey: "key-student-2" }),
      (error: unknown) => {
        if (!(error instanceof AuthApiError)) {
          assert.fail("Se esperaba AuthApiError");
        }
        assert.equal(error.status, 409);
        assert.ok(error.fieldErrors.email);
        return true;
      },
    );
  });

  it("garantiza idempotencia y unicidad de NIT/correo al registrar universidad", async () => {
    const payload = {
      fullName: "Carlos Gómez",
      email: "admisiones@uni-ejemplo.edu.co",
      password: "Password123!",
      confirmPassword: "Password123!",
      name: "Universidad Ejemplo",
      nit: "900123456-1",
      type: "Privada" as const,
      city: "Bogotá",
      website: "https://www.uni-ejemplo.edu.co",
      description: "Institución acreditada.",
    };

    const first = await registerUniversity(payload, {
      idempotencyKey: "key-uni-1",
    });
    const retry = await registerUniversity(payload, {
      idempotencyKey: "key-uni-1",
    });
    assert.deepEqual(first, retry);

    await assert.rejects(
      () =>
        registerUniversity(
          { ...payload, email: "otro@uni-ejemplo.edu.co" },
          { idempotencyKey: "key-uni-2" },
        ),
      (error: unknown) => {
        if (!(error instanceof AuthApiError)) {
          assert.fail("Se esperaba AuthApiError");
        }
        assert.equal(error.status, 409);
        assert.ok(error.fieldErrors.nit);
        return true;
      },
    );
  });

  it("rechaza payloads con patrones de inyección SQL, XSS o campos inválidos", () => {
    const sqliLogin = validateLogin({
      email: "admin@nous.edu.co'; DROP TABLE users;--",
      password: "Password123!",
    });
    assert.equal(sqliLogin.valid, false);
    assert.ok(sqliLogin.errors.email);

    const sqliStudent = validateRegisterStudent({
      fullName: "Ana' OR '1'='1",
      email: "ana@correo.com",
      city: "Ciudad Inventada",
      password: "Password123!",
      confirmPassword: "Password123!",
      acceptTerms: false,
    });
    assert.equal(sqliStudent.valid, false);
    assert.ok(sqliStudent.errors.fullName);
    assert.ok(sqliStudent.errors.city);
    assert.ok(sqliStudent.errors.acceptTerms);

    const xssUni = validateRegisterUniversity({
      fullName: "Responsable <script>alert(1)</script>",
      email: "uni@correo.edu.co",
      password: "Password123!",
      confirmPassword: "Password123!",
      name: "Universidad UNION SELECT * FROM users",
      nit: "890980040-1",
      type: "Privada",
      city: "Medellín",
      website: "https://user:pass@uni.edu.co",
      description: "Normal",
    });
    assert.equal(xssUni.valid, false);
    assert.ok(xssUni.errors.fullName);
    assert.ok(xssUni.errors.name);
    assert.ok(xssUni.errors.website);
  });

  it("muestra el nombre real registrado al iniciar sesión", async () => {
    const email = "jhonatanrodriguezvanegas@gmail.com";
    await registerStudent(
      {
        fullName: "Jhonatan Rodríguez Vanegas",
        email,
        city: "Medellín",
        password: "Password123!",
        confirmPassword: "Password123!",
        acceptTerms: true,
      },
      { idempotencyKey: "key-jhonatan-1" },
    );

    const session = await login({
      email,
      password: "Password123!",
    });

    assert.equal(session.user.fullName, "Jhonatan Rodríguez Vanegas");
    assert.equal(session.user.email, email);
    assert.equal(session.user.role, "Student");
  });

  it("deriva el nombre desde el correo si no existe registro previo", async () => {
    const session = await login({
      email: "jhonatan.rodriguez@gmail.com",
      password: "Password123!",
    });

    assert.equal(session.user.fullName, "Jhonatan Rodriguez");
    assert.notEqual(session.user.fullName, "Valentina Mejía");

    const numericSession = await login({
      email: "123456@gmail.com",
      password: "Password123!",
    });

    assert.equal(numericSession.user.fullName, "Usuario");
  });
});
