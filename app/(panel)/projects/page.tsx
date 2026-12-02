import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { CountLabel, NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import { sectionByHref } from "@/lib/sections";
import type { Project } from "@/lib/types";

export const metadata: Metadata = { title: "Projects" };
const section = sectionByHref("/projects");

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").select("*").order("sort_order").order("id");
  const projects = (data ?? []) as Project[];

  return (
    <>
      <PageHeader
        eyebrow="Contenido"
        title="Projects"
        description="El orden de estas tarjetas es el orden en que aparecen en tu portfolio."
        actions={<NewButton href="/projects/new" label="Nuevo proyecto" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-rose-ink">Error al cargar: {error.message}</p>}
      <p className="mb-4 text-sm text-muted">
        <CountLabel count={projects.length} singular="proyecto" plural="proyectos" />
      </p>
      <ItemList
        table="projects"
        basePath="/projects"
        tone={section.tone}
        icon={section.icon}
        emptyText="Todavía no tienes proyectos."
        items={projects.map((p) => ({
          id: p.id,
          title: p.title,
          subtitle: p.live_demo_url ? "Con demo en vivo" : p.github_url ? "Código en GitHub" : null,
          image: p.cover_image,
          tags: p.technologies,
        }))}
      />
    </>
  );
}
