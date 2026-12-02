"use client";
// Campos simples: texto, área de texto y número.
import { useFormContext } from "./EntityForm";

export const inputClass =
  "w-full rounded-xl border border-transparent bg-field px-3.5 py-2.5 text-[15px] text-ink placeholder:text-faint outline-none transition focus:border-accent/40 focus:bg-card focus:ring-4 focus:ring-accent/10";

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
      <label htmlFor={name} className="mb-2 block text-sm font-medium text-ink">
        {label} {required && <span className="text-accent">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-2 text-sm text-rose-ink">{error}</p>
      ) : (
        hint && <p className="mt-2 text-[13px] text-faint">{hint}</p>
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

/** Título que separa grupos de campos dentro de un formulario */
export function FormSection({ title, description }: { title: string; description?: string }) {
  return (
    <div className="border-t border-line pt-7 first:border-t-0 first:pt-0">
      <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    </div>
  );
}
