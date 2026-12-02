import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { CountLabel, NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import { sectionByHref } from "@/lib/sections";
import type { Stack } from "@/lib/types";

export const metadata: Metadata = { title: "Tech Stack" };
const section = sectionByHref("/stack");

export default async function StackPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("stacks").select("*").order("sort_order").order("id");
  const stacks = (data ?? []) as Stack[];

  return (
    <>
      <PageHeader
        eyebrow="Contenido"
        title="Tech Stack"
        description="Las tecnologías de la pestaña Tech Stack, en este orden."
        actions={<NewButton href="/stack/new" label="Nueva tecnología" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-rose-ink">Error al cargar: {error.message}</p>}
      <p className="mb-4 text-sm text-muted">
        <CountLabel count={stacks.length} singular="tecnología" plural="tecnologías" />
      </p>
      <ItemList
        table="stacks"
        basePath="/stack"
        layout="tiles"
        tone={section.tone}
        icon={section.icon}
        emptyText="Todavía no tienes tecnologías."
        items={stacks.map((s) => ({ id: s.id, title: s.name, image: s.icon }))}
      />
    </>
  );
}
