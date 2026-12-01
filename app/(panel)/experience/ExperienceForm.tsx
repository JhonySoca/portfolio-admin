import EntityForm from "@/components/form/EntityForm";
import { FieldRow, TextField } from "@/components/form/Fields";
import ListField from "@/components/form/ListField";
import PeriodFields from "./PeriodFields";
import type { FormState } from "@/lib/form";
import type { Experience } from "@/lib/types";

export default function ExperienceForm({
  experience,
  action,
}: {
  experience?: Experience;
  action: (formData: FormData) => Promise<FormState>;
}) {
  return (
    <EntityForm action={action} cancelHref="/experience" submitLabel={experience ? "Guardar cambios" : "Agregar experiencia"}>
      <FieldRow>
        <TextField name="company" label="Empresa" required defaultValue={experience?.company} placeholder="Ej: Inmobideas" />
        <TextField name="position" label="Puesto" required defaultValue={experience?.position} placeholder="Ej: Systems Analyst" />
      </FieldRow>

      <PeriodFields startDate={experience?.start_date} endDate={experience?.end_date} isNew={!experience} />

      <TextField name="location" label="Ubicación" defaultValue={experience?.location} placeholder="Ej: Lima" />

      <ListField
        name="responsibilities"
        label="Responsabilidades y logros"
        required
        long
        defaultValue={experience?.responsibilities}
        placeholder="Ej: Implemented and supported IT infrastructure..."
        hint="Cada elemento es un punto de la lista. Escríbelos en inglés, como el resto del portfolio."
      />
    </EntityForm>
  );
}
