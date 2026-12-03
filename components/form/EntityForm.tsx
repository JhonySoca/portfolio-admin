"use client";
// Contenedor de formulario reutilizable para todas las secciones.
// - Pide confirmación antes de guardar (ventana propia del panel).
// - Si sales con cambios sin guardar, pregunta antes de descartarlos.
// - Envía los datos a una Server Action y muestra errores generales y por campo.
// - Bloquea "Guardar" mientras se suben archivos.
// Usamos onSubmit + startTransition en lugar de <form action> para que React
// NO borre lo que escribiste si hay un error de validación.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from "react";
import { LogOut, Loader2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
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

/** Convierte los datos del formulario en texto para poder compararlos */
function snapshot(form: HTMLFormElement | null): string {
  if (!form) return "";
  return [...new FormData(form).entries()]
    .map(([key, value]) => `${key}=${typeof value === "string" ? value : value.name}`)
    .join("&");
}

export const useFormContext = () => useContext(FormContext);

export default function EntityForm({
  action,
  cancelHref,
  submitLabel = "Guardar",
  confirmDescription = "Los cambios se publicarán en tu portfolio al instante.",
  children,
}: {
  action: (formData: FormData) => Promise<FormState | void>;
  cancelHref?: string;
  submitLabel?: string;
  confirmDescription?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();
  const [uploads, setUploads] = useState<Set<string>>(new Set());
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const formDataRef = useRef<FormData | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const initial = useRef("");

  // "Foto" de los datos al abrir el formulario, para saber luego si cambiaron
  useEffect(() => {
    initial.current = snapshot(formRef.current);
  }, []);
  const hasChanges = () => snapshot(formRef.current) !== initial.current;

  const setUploading = useCallback((key: string, uploading: boolean) => {
    setUploads((prev) => {
      const next = new Set(prev);
      if (uploading) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  const isUploading = uploads.size > 0;

  // 1. Al pulsar "Guardar": guardamos los datos y abrimos la confirmación
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUploading) return;
    formDataRef.current = new FormData(event.currentTarget);
    setConfirmSave(true);
  }

  // 2. Al confirmar: enviamos al servidor
  function save() {
    const formData = formDataRef.current;
    if (!formData) return;
    startTransition(async () => {
      const result = await action(formData);
      // Si la acción redirige (guardado con éxito) no llega aquí
      setConfirmSave(false);
      setState(result ?? {});
      if (result?.error) window.scrollTo({ top: 0, behavior: "smooth" });
      else initial.current = snapshot(formRef.current); // guardado: ya no hay cambios pendientes
    });
  }

  const closeSave = useCallback(() => setConfirmSave(false), []);
  const closeLeave = useCallback(() => setConfirmLeave(false), []);

  return (
    <FormContext.Provider value={{ fieldErrors: state.fieldErrors ?? {}, setUploading }}>
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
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
              onClick={(e) => {
                if (!hasChanges()) return;
                e.preventDefault();
                setConfirmLeave(true);
              }}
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

      <ConfirmDialog
        open={confirmSave}
        variant="confirm"
        title={`¿${submitLabel}?`}
        description={confirmDescription}
        confirmLabel={submitLabel}
        pending={pending}
        onConfirm={save}
        onClose={closeSave}
      />
      <ConfirmDialog
        open={confirmLeave}
        variant="danger"
        icon={LogOut}
        title="¿Salir sin guardar?"
        description="Tienes cambios que todavía no guardaste. Si sales ahora, se perderán."
        confirmLabel="Salir sin guardar"
        cancelLabel="Seguir editando"
        onConfirm={() => cancelHref && router.push(cancelHref)}
        onClose={closeLeave}
      />
    </FormContext.Provider>
  );
}
