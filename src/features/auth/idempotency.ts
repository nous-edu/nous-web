import type {
  AuthUser,
  BackendErrorPayload,
  RegisterStudentResponse,
  RegisterUniversityResponse,
} from "./types";

interface IdempotencyEntry<TResponse> {
  fingerprint: string;
  promise: Promise<TResponse>;
}

/**
 * Genera una llave de idempotencia única por intento de registro.
 */
export function generateIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Almacén de idempotencia y unicidad en memoria para evitar registros duplicados
 * por doble clic, reintentos con la misma Idempotency-Key o correos/NIT repetidos.
 */
export class IdempotentRegistrationStore {
  private readonly studentByKey = new Map<
    string,
    IdempotencyEntry<RegisterStudentResponse>
  >();
  private readonly universityByKey = new Map<
    string,
    IdempotencyEntry<RegisterUniversityResponse>
  >();
  private readonly registeredEmails = new Set<string>();
  private readonly registeredNits = new Set<string>();
  private readonly registeredUsers = new Map<string, AuthUser>();

  async runStudentRegistration(
    params: { email: string; idempotencyKey?: string },
    createFn: () => Promise<RegisterStudentResponse>,
  ): Promise<RegisterStudentResponse> {
    const email = params.email.trim().toLowerCase();
    const key = params.idempotencyKey?.trim();

    if (key) {
      const existing = this.studentByKey.get(key);
      if (existing) {
        if (existing.fingerprint !== email) {
          const conflict: BackendErrorPayload = {
            error: "IDEMPOTENCY_CONFLICT",
            message:
              "La llave de idempotencia ya fue usada con un correo diferente.",
            status: 409,
          };
          throw conflict;
        }
        return existing.promise;
      }
    }

    if (this.registeredEmails.has(email)) {
      const duplicate: BackendErrorPayload = {
        title: "Conflicto de registro",
        detail: "Ya existe una cuenta registrada con este correo electrónico.",
        status: 409,
        errors: {
          email: ["Este correo electrónico ya está en uso."],
        },
      };
      throw duplicate;
    }

    const promise = (async () => {
      const result = await createFn();
      this.registeredEmails.add(email);
      this.registeredUsers.set(email, result.user);
      return result;
    })();

    if (key) {
      this.studentByKey.set(key, { fingerprint: email, promise });
    }

    try {
      return await promise;
    } catch (error) {
      if (key) {
        this.studentByKey.delete(key);
      }
      throw error;
    }
  }

  async runUniversityRegistration(
    params: { email: string; nit: string; idempotencyKey?: string },
    createFn: () => Promise<RegisterUniversityResponse>,
  ): Promise<RegisterUniversityResponse> {
    const email = params.email.trim().toLowerCase();
    const nit = params.nit.trim();
    const fingerprint = `${email}|${nit}`;
    const key = params.idempotencyKey?.trim();

    if (key) {
      const existing = this.universityByKey.get(key);
      if (existing) {
        if (existing.fingerprint !== fingerprint) {
          const conflict: BackendErrorPayload = {
            error: "IDEMPOTENCY_CONFLICT",
            message:
              "La llave de idempotencia ya fue usada con datos diferentes.",
            status: 409,
          };
          throw conflict;
        }
        return existing.promise;
      }
    }

    const emailTaken = this.registeredEmails.has(email);
    const nitTaken = this.registeredNits.has(nit);

    if (emailTaken || nitTaken) {
      const duplicate: BackendErrorPayload = {
        error: "UNIVERSITY_ALREADY_EXISTS",
        message:
          "No se pudo completar el registro. Verifica los datos señalados.",
        status: 409,
        errors: {
          ...(emailTaken
            ? { email: ["Ya existe una cuenta asociada a este correo."] }
            : {}),
          ...(nitTaken
            ? { nit: ["Este NIT ya se encuentra registrado en Nous."] }
            : {}),
        },
      };
      throw duplicate;
    }

    const promise = (async () => {
      const result = await createFn();
      this.registeredEmails.add(email);
      this.registeredNits.add(nit);
      this.registeredUsers.set(email, result.user);
      return result;
    })();

    if (key) {
      this.universityByKey.set(key, { fingerprint, promise });
    }

    try {
      return await promise;
    } catch (error) {
      if (key) {
        this.universityByKey.delete(key);
      }
      throw error;
    }
  }

  findUserByEmail(email: string): AuthUser | undefined {
    return this.registeredUsers.get(email.trim().toLowerCase());
  }

  reset(): void {
    this.studentByKey.clear();
    this.universityByKey.clear();
    this.registeredEmails.clear();
    this.registeredNits.clear();
    this.registeredUsers.clear();
  }
}

export const registrationIdempotencyStore = new IdempotentRegistrationStore();

export function resetMockRegistrationStore(): void {
  registrationIdempotencyStore.reset();
}
