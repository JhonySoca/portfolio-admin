"use client";
// Ventana flotante reutilizable: fondo oscuro, animación de entrada,
// se cierra con Escape o haciendo clic fuera, y bloquea el scroll de atrás.
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { EASE } from "@/components/motion/Reveal";

export default function Modal({
  open,
  onClose,
  locked = false,
  role = "dialog",
  labelledBy,
  className = "max-w-sm",
  children,
}: {
  open: boolean;
  onClose: () => void;
  /** Mientras algo se está guardando, no se puede cerrar */
  locked?: boolean;
  role?: "dialog" | "alertdialog";
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !locked) onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, locked, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center">
          <motion.div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !locked && onClose()}
          />
          <motion.div
            role={role}
            aria-modal="true"
            aria-labelledby={labelledBy}
            className={`relative max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-4xl bg-card p-6 shadow-[0_24px_60px_-20px_rgba(13,13,16,0.35)] ${className}`}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
