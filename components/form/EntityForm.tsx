"use client";
// Contenedor de formulario reutilizable para todas las secciones.
// - Envía los datos a una Server Action.
// - Muestra errores generales y por campo (los campos los leen del "contexto").
// - Bloquea "Guardar" mientras se suben archivos.
// Usamos onSubmit + startTransition en lugar de <form action> para que React
// NO borre lo que escribiste si hay un error de validación.
import Link from "next/link";
import { createContext, useCallback, useContext, useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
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
          <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {state.error}
          </p>
        )}

        <div className="space-y-6 rounded-xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
          {children}
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {cancelHref && (
            <Link
              href={cancelHref}
              className="rounded-lg border border-slate-700 px-5 py-2.5 text-center text-sm font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Cancelar
            </Link>
          )}
          <button
            type="submit"
            disabled={pending || isUploading}
            className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {pending ? "Guardando..." : isUploading ? "Subiendo archivos..." : submitLabel}
          </button>
        </div>
      </form>
    </FormContext.Provider>
  );
}
