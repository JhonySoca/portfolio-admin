import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/motion/Reveal";
import { createClient } from "@/lib/supabase/server";
import type { Message } from "@/lib/types";
import Inbox from "./Inbox";

export const metadata: Metadata = { title: "Mensajes" };

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <>
      <PageHeader
        eyebrow="Herramientas"
        title="Mensajes"
        description="Lo que te escriben desde el formulario Contact Me de tu portfolio."
      />

      {error ? (
        <Reveal className="rounded-4xl bg-card p-6">
          <p className="font-semibold">Falta un paso en Supabase</p>
          <p className="mt-1.5 max-w-xl text-sm text-muted">
            No se encontró la tabla de mensajes. Ejecuta el archivo{" "}
            <code className="rounded bg-field px-1.5 py-0.5 text-ink">supabase/messages.sql</code> en el SQL Editor de
            Supabase y recarga esta página.
          </p>
          <p className="mt-3 text-xs text-faint">Detalle: {error.message}</p>
        </Reveal>
      ) : (
        <Reveal>
          <Inbox messages={(data ?? []) as Message[]} />
        </Reveal>
      )}
    </>
  );
}
