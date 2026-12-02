"use client";
// Contenedor de formulario reutilizable para todas las secciones.
// - Envía los datos a una Server Action.
// - Muestra errores generales y por campo (los campos los leen del "contexto").
// - Bloquea "Guardar" mientras se suben archivos.
// Usamos onSubmit + startTransition en lugar de <form action> para que React
// NO borre lo que escribiste si hay un error de validación.
import Link from "next/link";
import { createContext, useCallback, useContext, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { btnPrimary, btnSecondary } from "@/lib/ui";
import type { FormState } from "@/lib/form";

interface FormContextValue {
  fieldErrors: Record<string, string>;
  setUploading: (key: string, uploading: boolean) => void;
}

const FormContext = createContext<FormContextValue>({
  fieldErrors: {},
  setUploading: () => {},
});

export const useFormContext = () => useContext(FormContext);

export default function EntityForm({
  action,
  cancelHref,
  submitLabel = "Guardar",
  children,
}: {
  action: (formData: FormData) => Promise<FormState | void>;
  cancelHref?: string;
  submitLabel?: string;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();
  const [uploads, setUploads] = useState<Set<string>>(new Set());

  const setUploading = useCallback((key: string, uploading: boolean) => {
    setUploads((prev) => {
      const next = new Set(prev);
      if (uploading) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  const isUploading = uploads.size > 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUploading) return;
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await action(formData);
      // Si la acción redirige (guardado con éxito) no llega aquí
      setState(result ?? {});
      if (result?.error) window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  return (
    <FormContext.Provider value={{ fieldErrors: state.fieldErrors ?? {}, setUploading }}>
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {state.error && (
          <p role="alert" className="rounded-2xl bg-rose px-4 py-3 text-sm text-rose-ink">
            {state.error}
          </p>
        )}

        <div className="space-y-7 rounded-4xl border border-line bg-card p-5 sm:p-8">
          {children}
        </div>

        <div className="sticky bottom-4 z-10 flex flex-col-reverse gap-2 rounded-full sm:flex-row sm:justify-end">
          {cancelHref && (
            <Link
              href={cancelHref}
              className={`${btnSecondary} shadow-sm`}
            >
              Cancelar
            </Link>
          )}
          <button
            type="submit"
            disabled={pending || isUploading}
            className={`${btnPrimary} min-w-40 shadow-[0_8px_24px_-8px_rgba(13,13,16,0.5)]`}
          >
            {(pending || isUploading) && <Loader2 className="size-4 animate-spin" />}
            {pending ? "Guardando..." : isUploading ? "Subiendo archivos..." : submitLabel}
          </button>
        </div>
      </form>
    </FormContext.Provider>
  );
}
