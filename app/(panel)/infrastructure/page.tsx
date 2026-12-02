import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { CountLabel, NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import { sectionByHref } from "@/lib/sections";
import type { Infrastructure } from "@/lib/types";

export const metadata: Metadata = { title: "Infrastructure" };
const section = sectionByHref("/infrastructure");

export default async function InfrastructurePage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("infrastructure").select("*").order("sort_order").order("id");
  const items = (data ?? []) as Infrastructure[];

  return (
    <>
      <PageHeader
        eyebrow="Contenido"
        title="Infrastructure"
        description="Tus trabajos de redes, servidores, cableado y soporte."
        actions={<NewButton href="/infrastructure/new" label="Nuevo caso" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-rose-ink">Error al cargar: {error.message}</p>}
      <p className="mb-4 text-sm text-muted">
        <CountLabel count={items.length} singular="caso" plural="casos" />
      </p>
      <ItemList
        table="infrastructure"
        basePath="/infrastructure"
        tone={section.tone}
        icon={section.icon}
        emptyText="Todavía no tienes casos de infraestructura."
        items={items.map((i) => ({
          id: i.id,
          title: i.title,
          subtitle: [i.location, i.role].filter(Boolean).join(" · "),
          image: i.cover_image,
          badge: i.category,
          tags: i.tools,
        }))}
      />
    </>
  );
}
