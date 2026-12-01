import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import InfrastructureForm from "../InfrastructureForm";
import { saveInfrastructure } from "../actions";

export const metadata: Metadata = { title: "Nuevo caso de infraestructura" };

export default function NewInfrastructurePage() {
  return (
    <>
      <PageHeader title="Nuevo caso de infraestructura" description="Se agregará al final de la lista." />
      <InfrastructureForm action={saveInfrastructure.bind(null, null)} />
    </>
  );
}
