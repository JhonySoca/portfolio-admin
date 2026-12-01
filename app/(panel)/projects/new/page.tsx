import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ProjectForm from "../ProjectForm";
import { saveProject } from "../actions";

export const metadata: Metadata = { title: "Nuevo proyecto" };

export default function NewProjectPage() {
  // .bind(null, null) → la acción recibe id = null, es decir, "crear"
  return (
    <>
      <PageHeader title="Nuevo proyecto" description="Se agregará al final de la lista." />
      <ProjectForm action={saveProject.bind(null, null)} />
    </>
  );
}
