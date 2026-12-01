"use server";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { refreshAfterChange } from "@/lib/revalidate";
import { nextSortOrder } from "@/lib/db";
import { getList, getOptionalText, getText, Validator, type FormState } from "@/lib/form";

// Formato de fecha que usa el portfolio: "MM/AAAA" (ej: 08/2025)
const DATE_FORMAT = /^(0[1-9]|1[0-2])\/\d{4}$/;

/** Crea (id = null) o actualiza una experiencia laboral */
export async function saveExperience(id: number | null, formData: FormData): Promise<FormState> {
  const isCurrent = formData.get("is_current") === "on";

  const data = {
    company: getText(formData, "company"),
    position: getText(formData, "position"),
    start_date: getOptionalText(formData, "start_date"),
    // Trabajo actual → sin fecha de fin → el portfolio muestra "Present"
    end_date: isCurrent ? null : getOptionalText(formData, "end_date"),
    location: getOptionalText(formData, "location"),
    responsibilities: getList(formData, "responsibilities"),
  };

  const v = new Validator()
    .required("company", data.company, "La empresa")
    .required("position", data.position, "El puesto")
    .required("start_date", data.start_date, "La fecha de inicio")
    .check(!data.start_date || DATE_FORMAT.test(data.start_date), "start_date", "Usa el formato MM/AAAA (ej: 08/2025).")
    .check(isCurrent || !!data.end_date, "end_date", "Indica la fecha de fin o marca 'Trabajo actual'.")
    .check(!data.end_date || DATE_FORMAT.test(data.end_date), "end_date", "Usa el formato MM/AAAA (ej: 12/2026).")
    .check(data.responsibilities.length > 0, "responsibilities", "Agrega al menos una responsabilidad.");
  if (!v.ok) return v.toState();

  const supabase = await requireAdmin();

  if (id === null) {
    const { error } = await supabase
      .from("experiences")
      .insert({ ...data, sort_order: await nextSortOrder("experiences") });
    if (error) return { error: "No se pudo crear: " + error.message };
  } else {
    const { error } = await supabase.from("experiences").update(data).eq("id", id);
    if (error) return { error: "No se pudo guardar: " + error.message };
  }

  await refreshAfterChange();
  redirect(`/experience?ok=${id === null ? "created" : "updated"}`);
}
