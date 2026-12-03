"use client";
// Botones de cada elemento: mover antes/después, editar y eliminar.
import Link from "next/link";
import { useCallback, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, Loader2, PenLine, Trash2 } from "lucide-react";
import { deleteItem, moveItem } from "@/app/(panel)/actions";
import { btnIcon } from "@/lib/ui";
import ConfirmDialog from "@/components/ConfirmDialog";
import type { ContentTable } from "@/lib/types";

export default function RowActions({
  table,
  id,
  title,
  editHref,
  isFirst,
  isLast,
}: {
  table: ContentTable;
  id: number;
  title: string;
  editHref: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<{ error?: string }>, after?: () => void) =>
    startTransition(async () => {
      const result = await fn();
      after?.();
      if (result.error) setError(result.error);
    });

  const closeConfirm = useCallback(() => setConfirmOpen(false), []);
  const closeError = useCallback(() => setError(null), []);

  return (
    <div className="flex items-center gap-0.5">
      <button type="button" onClick={() => run(() => moveItem(table, id, "up"))} disabled={pending || isFirst} className={btnIcon} title="Mover antes" aria-label="Mover antes">
        <ChevronLeft className="size-4" />
      </button>
      <button type="button" onClick={() => run(() => moveItem(table, id, "down"))} disabled={pending || isLast} className={btnIcon} title="Mover después" aria-label="Mover después">
        <ChevronRight className="size-4" />
      </button>
      <span className="mx-1 h-4 w-px bg-line" />
      {pending ? (
        <span className="inline-flex size-8 items-center justify-center">
          <Loader2 className="size-4 animate-spin text-accent" />
        </span>
      ) : (
        <Link href={editHref} className={btnIcon} title="Editar" aria-label="Editar">
          <PenLine className="size-4" />
        </Link>
      )}
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        disabled={pending}
        className={`${btnIcon} hover:bg-rose hover:text-rose-ink`}
        title="Eliminar"
        aria-label="Eliminar"
      >
        <Trash2 className="size-4" />
      </button>

      {/* Confirmación antes de borrar (se queda abierta mientras se elimina) */}
      <ConfirmDialog
        open={confirmOpen}
        title={`¿Eliminar "${title}"?`}
        description="Se quitará de tu portfolio junto con sus archivos. Esta acción no se puede deshacer."
        pending={pending}
        onConfirm={() => run(() => deleteItem(table, id), closeConfirm)}
        onClose={closeConfirm}
      />

      {/* Aviso si algo falla (en lugar del alert del navegador) */}
      <ConfirmDialog
        open={error !== null}
        variant="error"
        title="No se pudo completar"
        description={error ?? ""}
        confirmLabel="Entendido"
        cancelLabel={null}
        onConfirm={closeError}
        onClose={closeError}
      />
    </div>
  );
}
