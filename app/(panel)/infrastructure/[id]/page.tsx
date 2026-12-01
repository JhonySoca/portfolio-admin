import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import InfrastructureForm from "../InfrastructureForm";
import { saveInfrastructure } from "../actions";
import { createClient } from "@/lib/supabase/server";
import type { Infrastructure } from "@/lib/types";

export const metadata: Metadata = { title: "Editar caso de infraestructura" };

export default async function EditInfrastructurePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase.from("infrastructure").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  const item = data as Infrastructure;

  return (
    <>
      <PageHeader title="Editar caso de infraestructura" description={item.title} />
      <InfrastructureForm item={item} action={saveInfrastructure.bind(null, id)} />
    </>
  );
}
