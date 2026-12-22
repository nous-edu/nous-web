import { registrationIdempotencyStore } from "../idempotency";
import type {
  AuthRequestOptions,
  BackendErrorPayload,
  LoginPayload,
  LoginResponse,
  RegisterStudentPayload,
  RegisterStudentResponse,
  RegisterUniversityPayload,
  RegisterUniversityResponse,
} from "../types";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Genera un nombre legible a partir del correo cuando no existe un registro previo en memoria.
 */
function formatDisplayNameFromEmail(email: string): string {
  const localPart = email.split("@")[0] ?? "";
  const words = localPart
    .split(/[._+-]+/)
    .map((segment) => segment.replace(/\d+/g, "").trim())
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());

  return words.length > 0 ? words.join(" ") : "Usuario";
}

/**
 * Simula POST /api/auth/login mientras se integra el cliente HTTP (#6) y nous-api-core#6.
 * Usa `error@nous.edu.co` para probar la respuesta de error del backend.
 */
export async function mockLogin(payload: LoginPayload): Promise<LoginResponse> {
  await delay(350);

  const email = payload.email.trim().toLowerCase();

  if (email === "error@nous.edu.co" || payload.password === "error123") {
    const backendError: BackendErrorPayload = {
      error: "INVALID_CREDENTIALS",
      message: "El correo o la contraseña no son correctos.",
      status: 401,
    };
    throw backendError;
  }

  const registeredUser = registrationIdempotencyStore.findUserByEmail(email);

  if (registeredUser) {
    return {
      token: "mock-jwt-hs256-session",
      user: registeredUser,
    };
  }

  const isUniversity = email.includes("universidad") || email.includes(".edu");

  return {
    token: "mock-jwt-hs256-session",
    user: {
      id: "8d3a9c12-4b78-4c1a-9f11-0f45e12a9011",
      email,
      fullName: formatDisplayNameFromEmail(email),
      role: isUniversity ? "University" : "Student",
      city: "Medellín",
      createdAt: "2026-12-15T18:00:00Z",
    },
  };
}

/**
 * Simula POST /api/auth/register para estudiantes con idempotencia y unicidad de correo.
 * Usa `duplicado@correo.com` para probar error de correo existente del backend.
 */
export async function mockRegisterStudent(
  payload: RegisterStudentPayload,
  options: AuthRequestOptions = {},
): Promise<RegisterStudentResponse> {
  const email = payload.email.trim().toLowerCase();

  return registrationIdempotencyStore.runStudentRegistration(
    { email, idempotencyKey: options.idempotencyKey },
    async () => {
      await delay(400);

      if (email === "duplicado@correo.com") {
        const backendError: BackendErrorPayload = {
          title: "Conflicto de registro",
          detail:
            "Ya existe una cuenta registrada con este correo electrónico.",
          status: 409,
          errors: {
            email: ["Este correo electrónico ya está en uso."],
          },
        };
        throw backendError;
      }

      return {
        token: "mock-jwt-hs256-student",
        user: {
          id: "c4d8e21a-1f92-48a9-8e14-2b7a98f10233",
          email,
          fullName: payload.fullName.trim(),
          role: "Student",
          city: payload.city.trim(),
          createdAt: new Date().toISOString(),
        },
      };
    },
  );
}

/**
 * Simula POST /api/auth/register-university con idempotencia y unicidad de correo/NIT.
 * Usa `duplicado@correo.com` o NIT `000000000-0` para probar errores del backend.
 */
export async function mockRegisterUniversity(
  payload: RegisterUniversityPayload,
  options: AuthRequestOptions = {},
): Promise<RegisterUniversityResponse> {
  const email = payload.email.trim().toLowerCase();
  const nit = payload.nit.trim();

  return registrationIdempotencyStore.runUniversityRegistration(
    { email, nit, idempotencyKey: options.idempotencyKey },
    async () => {
      await delay(450);

      if (email === "duplicado@correo.com" || nit === "000000000-0") {
        const backendError: BackendErrorPayload = {
          error: "UNIVERSITY_ALREADY_EXISTS",
          message:
            "No se pudo completar el registro. Verifica los datos señalados.",
          status: 409,
          errors: {
            ...(email === "duplicado@correo.com"
              ? { email: ["Ya existe una cuenta asociada a este correo."] }
              : {}),
            ...(nit === "000000000-0"
              ? { nit: ["Este NIT ya se encuentra registrado en Nous."] }
              : {}),
          },
        };
        throw backendError;
      }

      const ownerUserId = "a17e22b4-77a9-4a51-9a8d-5541f2d9b810";

      return {
        user: {
          id: ownerUserId,
          email,
          fullName: payload.fullName.trim(),
          role: "University",
          city: payload.city.trim(),
          createdAt: new Date().toISOString(),
        },
        university: {
          id: "e5f12c90-332b-472c-8620-81c91ab4c720",
          ownerUserId,
          name: payload.name.trim(),
          nit,
          type: payload.type,
          city: payload.city.trim(),
          website: payload.website.trim(),
          description: payload.description.trim() || undefined,
          highQualityAccreditation: false,
          status: "Pending",
        },
        message:
          "Tu universidad fue registrada y está pendiente de aprobación por el equipo de Nous.",
      };
    },
  );
}
