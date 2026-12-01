import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import ExperienceForm from "../ExperienceForm";
import { saveExperience } from "../actions";
import { createClient } from "@/lib/supabase/server";
import type { Experience } from "@/lib/types";

export const metadata: Metadata = { title: "Editar experiencia" };

export default async function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase.from("experiences").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  const experience = data as Experience;

  return (
    <>
      <PageHeader title="Editar experiencia" description={`${experience.company} — ${experience.position}`} />
      <ExperienceForm experience={experience} action={saveExperience.bind(null, id)} />
    </>
  );
}
