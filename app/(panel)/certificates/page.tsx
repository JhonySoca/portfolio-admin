import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import type { Certificate } from "@/lib/types";

export const metadata: Metadata = { title: "Certificates" };

export default async function CertificatesPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("certificates").select("*").order("sort_order").order("id");
  const certificates = (data ?? []) as Certificate[];

  return (
    <>
      <PageHeader
        title="Certificates"
        description="Certificados que aparecen en la pestaña Certificates."
        actions={<NewButton href="/certificates/new" label="Nuevo certificado" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-red-400">Error al cargar: {error.message}</p>}
      <ItemList
        table="certificates"
        basePath="/certificates"
        emptyText="Todavía no tienes certificados."
        items={certificates.map((c) => ({
          id: c.id,
          title: c.title,
          subtitle: c.issuer,
          image: c.image,
        }))}
      />
    </>
  );
}
