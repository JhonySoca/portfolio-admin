import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import EntityForm from "@/components/form/EntityForm";
import { FieldRow, FormSection, NumberField, TextAreaField, TextField } from "@/components/form/Fields";
import FileField from "@/components/form/FileField";
import { SavedNotice } from "@/components/list/SectionToolbar";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { saveProfile } from "./actions";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("profile").select("*").eq("id", 1).maybeSingle();
  const profile = (data ?? undefined) as Profile | undefined;

  return (
    <>
      <PageHeader eyebrow="Contenido" title="Profile" description="Tus datos generales: aparecen en la portada, Home y About." />
      <SavedNotice ok={ok} />

      <EntityForm action={saveProfile} submitLabel="Guardar perfil">
        <FormSection title="Datos personales" description="Tu nombre y cómo te presentas." />
        <FieldRow>
          <TextField name="full_name" label="Nombre completo" required defaultValue={profile?.full_name} placeholder="Jhony Soca Diaz" />
          <TextField name="headline" label="Subtítulo" required defaultValue={profile?.headline} placeholder="Software Development Technician" hint="Debajo de 'Software Developer' en Home." />
        </FieldRow>

        <TextAreaField name="home_description" label="Descripción de Home" rows={3} defaultValue={profile?.home_description} />
        <TextAreaField name="about_text" label="Texto de About" rows={8} defaultValue={profile?.about_text} hint="El párrafo largo de la sección 'About Me'." />

        <NumberField name="years_experience" label="Años de experiencia" min={0} max={60} defaultValue={profile?.years_experience} />

        <FormSection title="Foto y CV" description="Tu foto circular de About y el archivo del botón Download CV." />

        <FileField
          name="profile_photo"
          label="Foto de perfil"
          required
          folder="profile"
          defaultValue={profile?.profile_photo}
          previewClass="size-40 rounded-full object-cover"
        />
        <FileField
          name="cv_file"
          label="CV (PDF)"
          kind="pdf"
          folder="profile"
          defaultValue={profile?.cv_file}
          hint="Al subir uno nuevo, el botón 'Download CV' de tu portfolio descargará este."
        />

        <FormSection title="Redes" description="Los botones de la portada y de Home." />
        <FieldRow>
          <TextField name="github_url" label="GitHub" type="url" defaultValue={profile?.github_url} placeholder="https://github.com/..." />
          <TextField name="linkedin_url" label="LinkedIn" type="url" defaultValue={profile?.linkedin_url} placeholder="https://www.linkedin.com/in/..." />
        </FieldRow>
      </EntityForm>
    </>
  );
}
