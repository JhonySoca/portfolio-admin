// Botón "Nuevo" y aviso de "Guardado" de cada sección.
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { btnPrimary } from "@/lib/ui";
import Reveal from "@/components/motion/Reveal";

export function NewButton({ href, label = "Nuevo" }: { href: string; label?: string }) {
  return (
    <Link href={href} className={btnPrimary}>
      <Plus className="size-4" /> {label}
    </Link>
  );
}

const MESSAGES: Record<string, string> = {
  created: "Creado. Tu portfolio se actualizará en unos segundos.",
  updated: "Cambios guardados. Tu portfolio se actualizará en unos segundos.",
};

/** Aviso verde si la URL trae ?ok=created o ?ok=updated */
export function SavedNotice({ ok }: { ok?: string }) {
  const message = ok ? MESSAGES[ok] : undefined;
  if (!message) return null;
  return (
    <Reveal className="mb-6 flex items-center gap-3 rounded-2xl bg-mint px-4 py-3 text-sm text-mint-ink">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-mint-ink text-white">
        <Check className="size-3" strokeWidth={3} />
      </span>
      {message}
    </Reveal>
  );
}

/** Contador pequeño junto al título: "7 elementos" */
export function CountLabel({ count, singular, plural }: { count: number; singular: string; plural: string }) {
  return (
    <span className="tabular-nums">
      {count} {count === 1 ? singular : plural}
    </span>
  );
}
