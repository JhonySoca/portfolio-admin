"use client";
// Ventana propia del panel para confirmar acciones o mostrar errores
// (reemplaza a confirm() y alert() del navegador, que no se pueden diseñar).
import { useEffect, useId, useRef } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import Modal from "@/components/Modal";
import { btnDanger, btnPrimary, btnSecondary } from "@/lib/ui";

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Eliminar",
  cancelLabel = "Cancelar",
  variant = "danger",
  pending = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  /** Si es null, solo se muestra el botón principal (para avisos de error) */
  cancelLabel?: string | null;
  variant?: "danger" | "error";
  pending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const id = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  // Al abrir, el foco va al botón seguro (Cancelar)
  useEffect(() => {
    if (open) requestAnimationFrame(() => (cancelRef.current ?? confirmRef.current)?.focus());
  }, [open]);

  const Icon = variant === "danger" ? Trash2 : AlertTriangle;

  return (
    <Modal open={open} onClose={onClose} locked={pending} role="alertdialog" labelledBy={`${id}-title`}>
      <span className="flex size-12 items-center justify-center rounded-2xl bg-rose text-rose-ink">
        <Icon className="size-5" />
      </span>

      <h2 id={`${id}-title`} className="mt-5 text-lg font-semibold tracking-tight text-ink">
        {title}
      </h2>
      {description && <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {cancelLabel && (
          <button ref={cancelRef} type="button" onClick={onClose} disabled={pending} className={btnSecondary}>
            {cancelLabel}
          </button>
        )}
        <button
          ref={confirmRef}
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className={variant === "danger" ? btnDanger : btnPrimary}
        >
          {pending && <Loader2 className="size-4 animate-spin" />}
          {pending ? "Eliminando..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
