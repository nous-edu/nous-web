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

function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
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

  if (!values.email.trim()) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (!values.password) {
    errors.password = "Ingresa tu contraseña.";
  } else if (values.password.length < 6) {
    errors.password = "La contraseña debe tener al menos 6 caracteres.";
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

  if (!values.fullName.trim()) {
    errors.fullName = "Ingresa tu nombre completo.";
  } else if (values.fullName.trim().length < 3) {
    errors.fullName = "El nombre debe tener al menos 3 caracteres.";
  }

  if (!values.email.trim()) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (!values.city.trim()) {
    errors.city = "Selecciona tu ciudad.";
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

/**
 * Valida los campos del formulario de registro de universidad.
 */
export function validateRegisterUniversity(
  values: RegisterUniversityPayload,
): ValidationResult<RegisterUniversityPayload> {
  const errors: FieldErrors<RegisterUniversityPayload> = {};

  if (!values.name.trim()) {
    errors.name = "Ingresa el nombre de la institución.";
  } else if (values.name.trim().length < 3) {
    errors.name = "El nombre de la institución es muy corto.";
  }

  if (!values.nit.trim()) {
    errors.nit = "Ingresa el NIT de la institución.";
  } else if (!NIT_REGEX.test(values.nit.trim())) {
    errors.nit = "Formato de NIT inválido (ej. 890980040-1).";
  }

  if (!values.city.trim()) {
    errors.city = "Selecciona la ciudad principal.";
  }

  if (!values.website.trim()) {
    errors.website = "Ingresa el sitio web oficial.";
  } else if (!isValidHttpUrl(values.website)) {
    errors.website = "Ingresa una URL válida con https:// o http://.";
  }

  if (values.description.trim().length > 600) {
    errors.description = "La descripción no puede superar 600 caracteres.";
  }

  if (!values.fullName.trim()) {
    errors.fullName = "Ingresa el nombre del responsable.";
  } else if (values.fullName.trim().length < 3) {
    errors.fullName = "El nombre debe tener al menos 3 caracteres.";
  }

  if (!values.email.trim()) {
    errors.email = "Ingresa el correo institucional.";
  } else if (!isValidEmail(values.email)) {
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
