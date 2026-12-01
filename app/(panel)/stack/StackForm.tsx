import EntityForm from "@/components/form/EntityForm";
import { TextField } from "@/components/form/Fields";
import FileField from "@/components/form/FileField";
import type { FormState } from "@/lib/form";
import type { Stack } from "@/lib/types";

export default function StackForm({
  stack,
  action,
}: {
  stack?: Stack;
  action: (formData: FormData) => Promise<FormState>;
}) {
  return (
    <EntityForm action={action} cancelHref="/stack" submitLabel={stack ? "Guardar cambios" : "Agregar tecnología"}>
      <TextField name="name" label="Nombre" required defaultValue={stack?.name} placeholder="Ej: React" maxLength={60} />
      <FileField
        name="icon"
        label="Logo"
        required
        folder="stacks"
        defaultValue={stack?.icon}
        previewClass="size-28 object-contain p-3"
        hint="Recomendado: SVG o PNG con fondo transparente."
      />
    </EntityForm>
  );
}
