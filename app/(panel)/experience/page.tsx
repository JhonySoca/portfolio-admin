import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import type { Experience } from "@/lib/types";

export const metadata: Metadata = { title: "Experience" };

export default async function ExperiencePage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("experiences").select("*").order("sort_order").order("id");
  const experiences = (data ?? []) as Experience[];

  return (
    <>
      <PageHeader
        title="Experience"
        description="Experiencia laboral que aparece en la ventana Professional Experience."
        actions={<NewButton href="/experience/new" label="Nueva experiencia" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-red-400">Error al cargar: {error.message}</p>}
      <ItemList
        table="experiences"
        basePath="/experience"
        emptyText="Todavía no tienes experiencias registradas."
        items={experiences.map((e) => ({
          id: e.id,
          title: `${e.company} — ${e.position}`,
          subtitle: [`${e.start_date ?? ""} - ${e.end_date ?? "Present"}`, e.location].filter(Boolean).join(" · "),
        }))}
      />
    </>
  );
}
