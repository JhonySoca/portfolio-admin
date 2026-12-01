import EntityForm from "@/components/form/EntityForm";
import { FieldRow, TextAreaField, TextField } from "@/components/form/Fields";
import ListField from "@/components/form/ListField";
import FileField from "@/components/form/FileField";
import MediaListField from "@/components/form/MediaListField";
import type { FormState } from "@/lib/form";
import type { Infrastructure } from "@/lib/types";

export default function InfrastructureForm({
  item,
  action,
}: {
  item?: Infrastructure;
  action: (formData: FormData) => Promise<FormState>;
}) {
  return (
    <EntityForm action={action} cancelHref="/infrastructure" submitLabel={item ? "Guardar cambios" : "Crear caso"}>
      <FieldRow>
        <TextField name="title" label="Título" required defaultValue={item?.title} placeholder="Ej: Data Center Deployment" maxLength={120} />
        <TextField name="category" label="Categoría" required defaultValue={item?.category} placeholder="Ej: Data Center" hint="Etiqueta corta que aparece en la tarjeta." />
      </FieldRow>

      <TextAreaField name="summary" label="Resumen" required rows={4} defaultValue={item?.summary} />

      <FieldRow>
        <TextField name="location" label="Ubicación" defaultValue={item?.location} placeholder="Ej: Lurín, Lima" />
        <TextField name="role" label="Tu rol" defaultValue={item?.role} placeholder="Ej: Installation and configuration" />
      </FieldRow>

      <FileField
        name="cover_image"
        label="Imagen de la tarjeta"
        required
        folder="infrastructure"
        defaultValue={item?.cover_image}
        hint="La imagen que se ve en la lista de Infrastructure."
      />

      <MediaListField
        name="media"
        label="Galería del detalle"
        folder="infrastructure"
        defaultValue={item?.media}
        allowVideo
        max={3}
        firstMustBeImage
        hint="Hasta 3 archivos: el 1º se muestra grande (debe ser imagen); el 2º y 3º pueden ser fotos o videos MP4."
      />

      <ListField name="tools" label="Herramientas y tecnologías" defaultValue={item?.tools} placeholder="Ej: Switching (Enter para agregar)" />

      <ListField name="highlights" label="Puntos destacados" long defaultValue={item?.highlights} placeholder="Ej: Configuración de switches y equipos de conectividad." />
    </EntityForm>
  );
}
