import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import type { Infrastructure } from "@/lib/types";

export const metadata: Metadata = { title: "Infrastructure" };

export default async function InfrastructurePage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("infrastructure")
    .select("*")
    .order("sort_order")
    .order("id");

  const items = (data ?? []) as Infrastructure[];

  return (
    <>
      <PageHeader
        title="Infrastructure"
        description="Trabajos de redes e infraestructura."
        actions={<NewButton href="/infrastructure/new" label="Nuevo caso" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-red-400">Error al cargar: {error.message}</p>}
      <ItemList
        table="infrastructure"
        basePath="/infrastructure"
        emptyText="Todavía no tienes casos de infraestructura."
        items={items.map((i) => ({
          id: i.id,
          title: i.title,
          subtitle: [i.category, i.location].filter(Boolean).join(" · "),
          image: i.cover_image,
        }))}
      />
    </>
  );
}
