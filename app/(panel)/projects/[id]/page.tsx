import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import ProjectForm from "../ProjectForm";
import { saveProject } from "../actions";
import { createClient } from "@/lib/supabase/server";
import type { Project } from "@/lib/types";

export const metadata: Metadata = { title: "Editar proyecto" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  const project = data as Project;

  return (
    <>
      <PageHeader title="Editar proyecto" description={project.title} />
      <ProjectForm project={project} action={saveProject.bind(null, id)} />
    </>
  );
}
