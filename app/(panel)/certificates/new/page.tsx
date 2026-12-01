import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import CertificateForm from "../CertificateForm";
import { saveCertificate } from "../actions";

export const metadata: Metadata = { title: "Nuevo certificado" };

export default function NewCertificatePage() {
  return (
    <>
      <PageHeader title="Nuevo certificado" description="Se agregará al final de la lista." />
      <CertificateForm action={saveCertificate.bind(null, null)} />
    </>
  );
}
