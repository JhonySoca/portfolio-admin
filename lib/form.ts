// Ayudantes para leer y validar los datos que llegan de los formularios.

/** Resultado que una Server Action devuelve al formulario */
export interface FormState {
  error?: string;                         // mensaje general
  fieldErrors?: Record<string, string>;   // errores por campo: { title: "Obligatorio" }
}

/** Texto obligatorio u opcional ("" si no viene) */
export function getText(fd: FormData, name: string): string {
  return String(fd.get(name) ?? "").trim();
}

/** Texto opcional: devuelve null si está vacío (así se guarda vacío en la base de datos) */
export function getOptionalText(fd: FormData, name: string): string | null {
  const value = getText(fd, name);
  return value === "" ? null : value;
}

/** Lista de textos: varios inputs con el mismo "name" → ["a", "b"] (sin vacíos) */
export function getList(fd: FormData, name: string): string[] {
  return fd
    .getAll(name)
    .map((v) => String(v).trim())
    .filter(Boolean);
}

export function getInt(fd: FormData, name: string, fallback = 0): number {
  const n = Number.parseInt(getText(fd, name), 10);
  return Number.isFinite(n) ? n : fallback;
}

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** Junta los errores de validación y los convierte en FormState */
export class Validator {
  private errors: Record<string, string> = {};

  required(name: string, value: string | null | undefined, label: string) {
    if (!value) this.errors[name] = `${label} es obligatorio.`;
    return this;
  }

  maxLength(name: string, value: string | null, max: number, label: string) {
    if (value && value.length > max) this.errors[name] = `${label} admite como máximo ${max} caracteres.`;
    return this;
  }

  url(name: string, value: string | null, label: string) {
    if (value && !isValidUrl(value)) this.errors[name] = `${label} debe ser un enlace válido (https://...).`;
    return this;
  }

  check(condition: boolean, name: string, message: string) {
    if (!condition) this.errors[name] = message;
    return this;
  }

  get ok() {
    return Object.keys(this.errors).length === 0;
  }

  toState(): FormState {
    return { error: "Revisa los campos marcados.", fieldErrors: this.errors };
  }
}
