import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import type { Project } from "@/lib/types";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order")
    .order("id");

  const projects = (data ?? []) as Project[];

  return (
    <>
      <PageHeader
        title="Projects"
        description="Proyectos de software. El orden de esta lista es el orden en tu portfolio."
        actions={<NewButton href="/projects/new" label="Nuevo proyecto" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-red-400">Error al cargar: {error.message}</p>}
      <ItemList
        table="projects"
        basePath="/projects"
        emptyText="Todavía no tienes proyectos."
        items={projects.map((p) => ({
          id: p.id,
          title: p.title,
          image: p.cover_image,
          tags: p.technologies,
        }))}
      />
    </>
  );
}
