"use client";
// Fechas de inicio y fin, con la casilla "Trabajo actual".
import { useState } from "react";
import { FieldRow, FieldWrapper, inputClass } from "@/components/form/Fields";

export default function PeriodFields({
  startDate,
  endDate,
  isNew,
}: {
  startDate?: string | null;
  endDate?: string | null;
  isNew: boolean;
}) {
  // Si ya existe y no tiene fecha de fin, es el trabajo actual
  const [isCurrent, setIsCurrent] = useState(!isNew && !endDate);

  return (
    <FieldRow>
      <FieldWrapper name="start_date" label="Fecha de inicio" required hint="Formato MM/AAAA, ej: 08/2025">
        <input id="start_date" name="start_date" defaultValue={startDate ?? ""} placeholder="08/2025" className={inputClass} />
      </FieldWrapper>

      <FieldWrapper name="end_date" label="Fecha de fin" hint="Formato MM/AAAA, ej: 12/2026">
        <input
          id="end_date"
          name="end_date"
          defaultValue={endDate ?? ""}
          placeholder={isCurrent ? "Present" : "12/2026"}
          disabled={isCurrent}
          className={`${inputClass} disabled:opacity-50`}
        />
        <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            name="is_current"
            checked={isCurrent}
            onChange={(e) => setIsCurrent(e.target.checked)}
            className="size-4 accent-ink"
          />
          Trabajo actual (se mostrará &quot;Present&quot;)
        </label>
      </FieldWrapper>
    </FieldRow>
  );
}
