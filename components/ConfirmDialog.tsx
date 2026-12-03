"use client";
// Ventana propia del panel para confirmar acciones o mostrar errores
// (reemplaza a confirm() y alert() del navegador, que no se pueden diseñar).
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { btnDanger, btnPrimary, btnSecondary } from "@/lib/ui";

const EASE = [0.22, 1, 0.36, 1] as const;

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
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  // Tecla Escape para cerrar y foco en el botón seguro (Cancelar) al abrir
  useEffect(() => {
    if (!open) return;
    (cancelRef.current ?? confirmRef.current)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, pending, onClose]);

  if (typeof document === "undefined") return null;

  const Icon = variant === "danger" ? Trash2 : AlertTriangle;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center">
          {/* Fondo oscuro: al hacer clic se cierra */}
          <motion.div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !pending && onClose()}
          />

          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby={description ? "confirm-desc" : undefined}
            className="relative w-full max-w-sm rounded-4xl bg-card p-6 shadow-[0_24px_60px_-20px_rgba(13,13,16,0.35)]"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-rose text-rose-ink">
              <Icon className="size-5" />
            </span>

            <h2 id="confirm-title" className="mt-5 text-lg font-semibold tracking-tight text-ink">
              {title}
            </h2>
            {description && (
              <p id="confirm-desc" className="mt-1.5 text-sm leading-relaxed text-muted">
                {description}
              </p>
            )}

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
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
