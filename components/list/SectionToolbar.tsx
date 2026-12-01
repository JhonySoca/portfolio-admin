// Barra superior de cada sección: botón "Nuevo" y mensaje de "Guardado".
import Link from "next/link";
import { CheckCircle2, Plus } from "lucide-react";

export function NewButton({ href, label = "Nuevo" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500"
    >
      <Plus className="size-4" /> {label}
    </Link>
  );
}

const MESSAGES: Record<string, string> = {
  created: "Creado correctamente. Tu portfolio se actualizará en unos segundos.",
  updated: "Cambios guardados. Tu portfolio se actualizará en unos segundos.",
};

/** Muestra el aviso verde si la URL trae ?ok=created o ?ok=updated */
export function SavedNotice({ ok }: { ok?: string }) {
  const message = ok ? MESSAGES[ok] : undefined;
  if (!message) return null;
  return (
    <p className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
      <CheckCircle2 className="size-4 shrink-0" /> {message}
    </p>
  );
}
