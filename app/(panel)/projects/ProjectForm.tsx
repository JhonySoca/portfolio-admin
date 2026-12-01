import EntityForm from "@/components/form/EntityForm";
import { FieldRow, TextAreaField, TextField } from "@/components/form/Fields";
import ListField from "@/components/form/ListField";
import FileField from "@/components/form/FileField";
import MediaListField from "@/components/form/MediaListField";
import type { FormState } from "@/lib/form";
import type { Project } from "@/lib/types";

export default function ProjectForm({
  project,
  action,
}: {
  project?: Project;
  action: (formData: FormData) => Promise<FormState>;
}) {
  return (
    <EntityForm action={action} cancelHref="/projects" submitLabel={project ? "Guardar cambios" : "Crear proyecto"}>
      <TextField name="title" label="Título" required defaultValue={project?.title} placeholder="Ej: Weather App" maxLength={120} />

      <TextAreaField
        name="description"
        label="Descripción"
        required
        rows={6}
        defaultValue={project?.description}
        hint="Se muestra en la tarjeta (recortada) y completa en la página de detalle."
      />

      <FileField
        name="cover_image"
        label="Imagen de portada"
        required
        folder="projects"
        defaultValue={project?.cover_image}
        hint="La imagen de la tarjeta en tu portfolio."
      />

      <MediaListField
        name="gallery"
        label="Galería"
        folder="projects"
        defaultValue={project?.gallery}
        hint="Capturas de la página de detalle, en este orden."
      />

      <ListField
        name="technologies"
        label="Tecnologías"
        defaultValue={project?.technologies}
        placeholder="Ej: React (Enter para agregar)"
      />

      <ListField
        name="features"
        label="Características principales"
        long
        defaultValue={project?.features}
        placeholder="Ej: Responsive design: se adapta a cualquier pantalla."
      />

      <FieldRow>
        <TextField
          name="live_demo_url"
          label="Enlace de la demo"
          type="url"
          defaultValue={project?.live_demo_url}
          placeholder="https://..."
          hint="Opcional. Si está vacío, la tarjeta muestra 'Source Code'."
        />
        <TextField
          name="github_url"
          label="Repositorio de GitHub"
          type="url"
          defaultValue={project?.github_url}
          placeholder="https://github.com/..."
        />
      </FieldRow>
    </EntityForm>
  );
}
