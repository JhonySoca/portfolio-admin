import EntityForm from "@/components/form/EntityForm";
import { FieldRow, TextField } from "@/components/form/Fields";
import FileField from "@/components/form/FileField";
import type { FormState } from "@/lib/form";
import type { Certificate } from "@/lib/types";

export default function CertificateForm({
  certificate,
  action,
}: {
  certificate?: Certificate;
  action: (formData: FormData) => Promise<FormState>;
}) {
  return (
    <EntityForm action={action} cancelHref="/certificates" submitLabel={certificate ? "Guardar cambios" : "Agregar certificado"}>
      <FieldRow>
        <TextField name="title" label="Título" required defaultValue={certificate?.title} placeholder="Ej: Introduction to Cybersecurity" maxLength={120} />
        <TextField name="issuer" label="Institución" defaultValue={certificate?.issuer} placeholder="Ej: Cisco Networking Academy" hint="Opcional." />
      </FieldRow>
      <FileField
        name="image"
        label="Imagen del certificado"
        required
        folder="certificates"
        defaultValue={certificate?.image}
        previewClass="max-h-64 w-full max-w-md object-contain"
        hint="Una captura o foto del certificado (JPG o PNG)."
      />
    </EntityForm>
  );
}
