"use client";
// Botones de cada fila: subir, bajar, editar y eliminar.
import Link from "next/link";
import { useTransition } from "react";
import { ArrowDown, ArrowUp, Loader2, Pencil, Trash2 } from "lucide-react";
import { deleteItem, moveItem } from "@/app/(panel)/actions";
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

  const run = (fn: () => Promise<{ error?: string }>) =>
    startTransition(async () => {
      const result = await fn();
      if (result.error) alert(result.error);
    });

  const handleDelete = () => {
    if (!confirm(`¿Eliminar "${title}"?\n\nEsta acción no se puede deshacer.`)) return;
    run(() => deleteItem(table, id));
  };

  const btn =
    "rounded-md p-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className="flex items-center gap-0.5">
      {pending && <Loader2 className="mr-1 size-4 animate-spin text-violet-400" />}
      <button type="button" onClick={() => run(() => moveItem(table, id, "up"))} disabled={pending || isFirst} className={btn} title="Subir" aria-label="Subir">
        <ArrowUp className="size-4" />
      </button>
      <button type="button" onClick={() => run(() => moveItem(table, id, "down"))} disabled={pending || isLast} className={btn} title="Bajar" aria-label="Bajar">
        <ArrowDown className="size-4" />
      </button>
      <Link href={editHref} className={btn} title="Editar" aria-label="Editar">
        <Pencil className="size-4" />
      </Link>
      <button
        type="button"
        onClick={handleDelete}
        disabled={pending}
        className="rounded-md p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
        title="Eliminar"
        aria-label="Eliminar"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
