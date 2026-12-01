"use client";
// Campos simples: texto, área de texto y número.
import { useFormContext } from "./EntityForm";

export const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/30";

/** Etiqueta + ayuda + mensaje de error alrededor de cualquier campo */
export function FieldWrapper({
  name,
  label,
  hint,
  required,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  const { fieldErrors } = useFormContext();
  const error = fieldErrors[name];
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-slate-200">
        {label} {required && <span className="text-violet-400">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-red-400">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

interface BaseProps {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  placeholder?: string;
}

export function TextField({
  defaultValue,
  type = "text",
  maxLength,
  ...props
}: BaseProps & { defaultValue?: string | null; type?: "text" | "url" | "email"; maxLength?: number }) {
  return (
    <FieldWrapper {...props}>
      <input
        id={props.name}
        name={props.name}
        type={type}
        defaultValue={defaultValue ?? ""}
        placeholder={props.placeholder}
        maxLength={maxLength}
        className={inputClass}
      />
    </FieldWrapper>
  );
}

export function TextAreaField({
  defaultValue,
  rows = 5,
  ...props
}: BaseProps & { defaultValue?: string | null; rows?: number }) {
  return (
    <FieldWrapper {...props}>
      <textarea
        id={props.name}
        name={props.name}
        rows={rows}
        defaultValue={defaultValue ?? ""}
        placeholder={props.placeholder}
        className={`${inputClass} resize-y leading-relaxed`}
      />
    </FieldWrapper>
  );
}

export function NumberField({
  defaultValue,
  min,
  max,
  ...props
}: BaseProps & { defaultValue?: number | null; min?: number; max?: number }) {
  return (
    <FieldWrapper {...props}>
      <input
        id={props.name}
        name={props.name}
        type="number"
        min={min}
        max={max}
        defaultValue={defaultValue ?? ""}
        placeholder={props.placeholder}
        className={`${inputClass} max-w-40`}
      />
    </FieldWrapper>
  );
}

/** Agrupa campos en 2 columnas en pantallas grandes */
export function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-6 sm:grid-cols-2">{children}</div>;
}
