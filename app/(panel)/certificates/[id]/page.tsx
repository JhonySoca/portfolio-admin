import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import CertificateForm from "../CertificateForm";
import { saveCertificate } from "../actions";
import { createClient } from "@/lib/supabase/server";
import type { Certificate } from "@/lib/types";

export const metadata: Metadata = { title: "Editar certificado" };

export default async function EditCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase.from("certificates").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  const certificate = data as Certificate;

  return (
    <>
      <PageHeader title="Editar certificado" description={certificate.title} />
      <CertificateForm certificate={certificate} action={saveCertificate.bind(null, id)} />
    </>
  );
}
