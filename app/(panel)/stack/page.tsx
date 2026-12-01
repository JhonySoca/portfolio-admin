import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import type { Stack } from "@/lib/types";

export const metadata: Metadata = { title: "Tech Stack" };

export default async function StackPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("stacks").select("*").order("sort_order").order("id");
  const stacks = (data ?? []) as Stack[];

  return (
    <>
      <PageHeader
        title="Tech Stack"
        description="Tecnologías que aparecen en la pestaña Tech Stack."
        actions={<NewButton href="/stack/new" label="Nueva tecnología" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-red-400">Error al cargar: {error.message}</p>}
      <ItemList
        table="stacks"
        basePath="/stack"
        emptyText="Todavía no tienes tecnologías."
        imageFit="contain"
        items={stacks.map((s) => ({ id: s.id, title: s.name, image: s.icon }))}
      />
    </>
  );
}
