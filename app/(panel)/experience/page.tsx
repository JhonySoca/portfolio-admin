import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { CountLabel, NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import { sectionByHref } from "@/lib/sections";
import type { Experience } from "@/lib/types";

export const metadata: Metadata = { title: "Experience" };
const section = sectionByHref("/experience");

export default async function ExperiencePage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("experiences").select("*").order("sort_order").order("id");
  const experiences = (data ?? []) as Experience[];

  return (
    <>
      <PageHeader
        eyebrow="Contenido"
        title="Experience"
        description="Lo que aparece en la ventana Professional Experience de tu portfolio."
        actions={<NewButton href="/experience/new" label="Nueva experiencia" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-rose-ink">Error al cargar: {error.message}</p>}
      <p className="mb-4 text-sm text-muted">
        <CountLabel count={experiences.length} singular="experiencia" plural="experiencias" />
      </p>
      <ItemList
        table="experiences"
        basePath="/experience"
        layout="rows"
        tone={section.tone}
        icon={section.icon}
        emptyText="Todavía no tienes experiencias registradas."
        items={experiences.map((e) => ({
          id: e.id,
          title: `${e.position} · ${e.company}`,
          subtitle: [`${e.start_date ?? ""} – ${e.end_date ?? "Present"}`, e.location].filter(Boolean).join("  ·  "),
        }))}
      />
    </>
  );
}
