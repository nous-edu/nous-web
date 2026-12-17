import { CIUDADES_COLOMBIA, TIPOS_INSTITUCION } from "./constants";
import type {
  LoginPayload,
  RegisterStudentPayload,
  RegisterUniversityPayload,
} from "./types";

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export interface ValidationResult<T> {
  valid: boolean;
  errors: FieldErrors<T>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIT_REGEX = /^[0-9]{7,12}(-[0-9])?$/;
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;

/**
 * Detecta patrones típicos de inyección SQL o etiquetas HTML/script en entradas de texto.
 * La protección principal en BD vive en EF Core/JPA parametrizados; esto añade defensa en profundidad.
 */
const UNSAFE_SQL_OR_SCRIPT_PATTERN =
  /(<[^>]*>|\/\*|\*\/|--\s|--$|;\s*(?:select|insert|update|delete|drop|alter|create|truncate|exec|union)\b|\bunion\s+(?:all\s+)?select\b|(?:'|"|`)\s*(?:or|and)\s+(?:'?\d+'?\s*=\s*'?\d+'?|true|false))/i;

const ALLOWED_CITIES = new Set(CIUDADES_COLOMBIA.map((item) => item.value));
const ALLOWED_TYPES = new Set(TIPOS_INSTITUCION.map((item) => item.value));

export function sanitizeTextInput(value: string): string {
  return value.replace(CONTROL_CHARS_REGEX, "").trim();
}

export function containsUnsafeSqlOrScriptPattern(value: string): boolean {
  return UNSAFE_SQL_OR_SCRIPT_PATTERN.test(value);
}

export function sanitizeLoginPayload(payload: LoginPayload): LoginPayload {
  return {
    email: sanitizeTextInput(payload.email).toLowerCase(),
    password: payload.password.replace(CONTROL_CHARS_REGEX, ""),
  };
}

export function sanitizeStudentPayload(
  payload: RegisterStudentPayload,
): RegisterStudentPayload {
  return {
    fullName: sanitizeTextInput(payload.fullName).replace(/\s+/g, " "),
    email: sanitizeTextInput(payload.email).toLowerCase(),
    city: sanitizeTextInput(payload.city),
    password: payload.password.replace(CONTROL_CHARS_REGEX, ""),
    confirmPassword: payload.confirmPassword.replace(CONTROL_CHARS_REGEX, ""),
    acceptTerms: Boolean(payload.acceptTerms),
  };
}

export function sanitizeUniversityPayload(
  payload: RegisterUniversityPayload,
): RegisterUniversityPayload {
  return {
    fullName: sanitizeTextInput(payload.fullName).replace(/\s+/g, " "),
    email: sanitizeTextInput(payload.email).toLowerCase(),
    password: payload.password.replace(CONTROL_CHARS_REGEX, ""),
    confirmPassword: payload.confirmPassword.replace(CONTROL_CHARS_REGEX, ""),
    name: sanitizeTextInput(payload.name).replace(/\s+/g, " "),
    nit: sanitizeTextInput(payload.nit),
    type: payload.type,
    city: sanitizeTextInput(payload.city),
    website: sanitizeTextInput(payload.website),
    description: sanitizeTextInput(payload.description),
  };
}

function isValidEmail(email: string): boolean {
  const clean = sanitizeTextInput(email);
  return (
    clean.length <= 254 &&
    EMAIL_REGEX.test(clean) &&
    !containsUnsafeSqlOrScriptPattern(clean)
  );
}

function isValidHttpUrl(value: string): boolean {
  const clean = sanitizeTextInput(value);
  if (clean.length > 255 || containsUnsafeSqlOrScriptPattern(clean)) {
    return false;
  }
  try {
    const parsed = new URL(clean);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}

function validatePasswordPair(
  password: string,
  confirmPassword: string,
): { password?: string; confirmPassword?: string } {
  const errors: { password?: string; confirmPassword?: string } = {};

  if (!password) {
    errors.password = "Ingresa una contraseña.";
  } else if (password.length < 8) {
    errors.password = "La contraseña debe tener al menos 8 caracteres.";
  } else if (password.length > 128) {
    errors.password = "La contraseña no puede superar 128 caracteres.";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Confirma tu contraseña.";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Las contraseñas no coinciden.";
  }

  return errors;
}

/**
 * Valida los campos del formulario de inicio de sesión.
 */
export function validateLogin(
  values: LoginPayload,
): ValidationResult<LoginPayload> {
  const errors: FieldErrors<LoginPayload> = {};
  const email = sanitizeTextInput(values.email);

  if (!email) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!isValidEmail(email)) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (!values.password) {
    errors.password = "Ingresa tu contraseña.";
  } else if (values.password.length < 6) {
    errors.password = "La contraseña debe tener al menos 6 caracteres.";
  } else if (values.password.length > 128) {
    errors.password = "La contraseña supera el límite permitido.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valida los campos del formulario de registro de estudiante.
 */
export function validateRegisterStudent(
  values: RegisterStudentPayload,
): ValidationResult<RegisterStudentPayload> {
  const errors: FieldErrors<RegisterStudentPayload> = {};
  const fullName = sanitizeTextInput(values.fullName);
  const email = sanitizeTextInput(values.email);
  const city = sanitizeTextInput(values.city);

  if (!fullName) {
    errors.fullName = "Ingresa tu nombre completo.";
  } else if (fullName.length < 3) {
    errors.fullName = "El nombre debe tener al menos 3 caracteres.";
  } else if (fullName.length > 120) {
    errors.fullName = "El nombre no puede superar 120 caracteres.";
  } else if (containsUnsafeSqlOrScriptPattern(fullName)) {
    errors.fullName =
      "El nombre contiene caracteres o secuencias no permitidas.";
  }

  if (!email) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!isValidEmail(email)) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (!city || !ALLOWED_CITIES.has(city)) {
    errors.city = "Selecciona una ciudad válida de la lista.";
  }

  const passwordErrors = validatePasswordPair(
    values.password,
    values.confirmPassword,
  );
  if (passwordErrors.password) errors.password = passwordErrors.password;
  if (passwordErrors.confirmPassword) {
    errors.confirmPassword = passwordErrors.confirmPassword;
  }

  if (!values.acceptTerms) {
    errors.acceptTerms =
      "Debes aceptar los términos de uso y la política de tratamiento de datos.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valida los campos del formulario de registro de universidad.
 */
export function validateRegisterUniversity(
  values: RegisterUniversityPayload,
): ValidationResult<RegisterUniversityPayload> {
  const errors: FieldErrors<RegisterUniversityPayload> = {};
  const name = sanitizeTextInput(values.name);
  const nit = sanitizeTextInput(values.nit);
  const city = sanitizeTextInput(values.city);
  const website = sanitizeTextInput(values.website);
  const description = sanitizeTextInput(values.description);
  const fullName = sanitizeTextInput(values.fullName);
  const email = sanitizeTextInput(values.email);

  if (!name) {
    errors.name = "Ingresa el nombre de la institución.";
  } else if (name.length < 3) {
    errors.name = "El nombre de la institución es muy corto.";
  } else if (name.length > 160) {
    errors.name = "El nombre no puede superar 160 caracteres.";
  } else if (containsUnsafeSqlOrScriptPattern(name)) {
    errors.name = "El nombre contiene caracteres o secuencias no permitidas.";
  }

  if (!nit) {
    errors.nit = "Ingresa el NIT de la institución.";
  } else if (!NIT_REGEX.test(nit)) {
    errors.nit = "Formato de NIT inválido (ej. 890980040-1).";
  }

  if (!ALLOWED_TYPES.has(values.type)) {
    errors.type = "Selecciona un tipo de institución válido.";
  }

  if (!city || !ALLOWED_CITIES.has(city)) {
    errors.city = "Selecciona una ciudad válida de la lista.";
  }

  if (!website) {
    errors.website = "Ingresa el sitio web oficial.";
  } else if (!isValidHttpUrl(website)) {
    errors.website = "Ingresa una URL válida con https:// o http://.";
  }

  if (description.length > 600) {
    errors.description = "La descripción no puede superar 600 caracteres.";
  } else if (description && containsUnsafeSqlOrScriptPattern(description)) {
    errors.description =
      "La descripción contiene caracteres o secuencias no permitidas.";
  }

  if (!fullName) {
    errors.fullName = "Ingresa el nombre del responsable.";
  } else if (fullName.length < 3) {
    errors.fullName = "El nombre debe tener al menos 3 caracteres.";
  } else if (fullName.length > 120) {
    errors.fullName = "El nombre no puede superar 120 caracteres.";
  } else if (containsUnsafeSqlOrScriptPattern(fullName)) {
    errors.fullName =
      "El nombre contiene caracteres o secuencias no permitidas.";
  }

  if (!email) {
    errors.email = "Ingresa el correo institucional.";
  } else if (!isValidEmail(email)) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  const passwordErrors = validatePasswordPair(
    values.password,
    values.confirmPassword,
  );
  if (passwordErrors.password) errors.password = passwordErrors.password;
  if (passwordErrors.confirmPassword) {
    errors.confirmPassword = passwordErrors.confirmPassword;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
