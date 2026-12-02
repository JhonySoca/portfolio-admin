import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ItemList from "@/components/list/ItemList";
import { CountLabel, NewButton, SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import { sectionByHref } from "@/lib/sections";
import type { Certificate } from "@/lib/types";

export const metadata: Metadata = { title: "Certificates" };
const section = sectionByHref("/certificates");

export default async function CertificatesPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("certificates").select("*").order("sort_order").order("id");
  const certificates = (data ?? []) as Certificate[];

  return (
    <>
      <PageHeader
        eyebrow="Contenido"
        title="Certificates"
        description="Certificados y cursos de la pestaña Certificates."
        actions={<NewButton href="/certificates/new" label="Nuevo certificado" />}
      />
      <SavedNotice ok={ok} />
      {error && <p className="mb-4 text-sm text-rose-ink">Error al cargar: {error.message}</p>}
      <p className="mb-4 text-sm text-muted">
        <CountLabel count={certificates.length} singular="certificado" plural="certificados" />
      </p>
      <ItemList
        table="certificates"
        basePath="/certificates"
        tone={section.tone}
        icon={section.icon}
        imageFit="contain"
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
