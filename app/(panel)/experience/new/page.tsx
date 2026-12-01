import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ExperienceForm from "../ExperienceForm";
import { saveExperience } from "../actions";

export const metadata: Metadata = { title: "Nueva experiencia" };

export default function NewExperiencePage() {
  return (
    <>
      <PageHeader title="Nueva experiencia" description="Se agregará al final de la lista." />
      <ExperienceForm action={saveExperience.bind(null, null)} />
    </>
  );
}
