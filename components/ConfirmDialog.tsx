"use client";
// Ventana propia del panel para confirmar acciones o mostrar errores
// (reemplaza a confirm() y alert() del navegador, que no se pueden diseñar).
//   variant="danger"  → eliminar / descartar (rojo)
//   variant="confirm" → guardar, crear, cerrar sesión (negro)
//   variant="error"   → aviso de que algo falló (solo botón "Entendido")
import { useEffect, useId, useRef } from "react";
import { AlertTriangle, Loader2, Save, Trash2, type LucideIcon } from "lucide-react";
import Modal from "@/components/Modal";
import { btnDanger, btnPrimary, btnSecondary } from "@/lib/ui";

type Variant = "danger" | "confirm" | "error";

const STYLE: Record<Variant, { icon: LucideIcon; chip: string; button: string; pending: string }> = {
  danger: { icon: Trash2, chip: "bg-rose text-rose-ink", button: btnDanger, pending: "Eliminando..." },
  confirm: { icon: Save, chip: "bg-lavender text-lavender-ink", button: btnPrimary, pending: "Guardando..." },
  error: { icon: AlertTriangle, chip: "bg-rose text-rose-ink", button: btnPrimary, pending: "" },
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Eliminar",
  cancelLabel = "Cancelar",
  variant = "danger",
  icon,
  pending = false,
  pendingLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  /** Si es null, solo se muestra el botón principal (para avisos de error) */
  cancelLabel?: string | null;
  variant?: Variant;
  /** Icono distinto al de la variante (opcional) */
  icon?: LucideIcon;
  pending?: boolean;
  pendingLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const id = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const style = STYLE[variant];
  const Icon = icon ?? style.icon;

  // Al abrir, el foco va al botón seguro (Cancelar)
  useEffect(() => {
    if (open) requestAnimationFrame(() => (cancelRef.current ?? confirmRef.current)?.focus());
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} locked={pending} role="alertdialog" labelledBy={`${id}-title`}>
      <span className={`flex size-12 items-center justify-center rounded-2xl ${style.chip}`}>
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
        <button ref={confirmRef} type="button" onClick={onConfirm} disabled={pending} className={style.button}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {pending ? (pendingLabel ?? style.pending) : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
