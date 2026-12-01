"use server";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { refreshAfterChange } from "@/lib/revalidate";
import { removeUnusedFiles } from "@/lib/storage-server";
import { nextSortOrder } from "@/lib/db";
import { getOptionalText, getText, Validator, type FormState } from "@/lib/form";

/** Crea (id = null) o actualiza una tecnología del Tech Stack */
export async function saveStack(id: number | null, formData: FormData): Promise<FormState> {
  const data = {
    name: getText(formData, "name"),
    icon: getOptionalText(formData, "icon"),
  };

  const v = new Validator()
    .required("name", data.name, "El nombre")
    .maxLength("name", data.name, 60, "El nombre")
    .required("icon", data.icon, "El logo");
  if (!v.ok) return v.toState();

  const supabase = await requireAdmin();

  if (id === null) {
    const { error } = await supabase
      .from("stacks")
      .insert({ ...data, sort_order: await nextSortOrder("stacks") });
    if (error) return { error: "No se pudo crear: " + error.message };
  } else {
    const { data: old } = await supabase.from("stacks").select("icon").eq("id", id).maybeSingle();
    const { error } = await supabase.from("stacks").update(data).eq("id", id);
    if (error) return { error: "No se pudo guardar: " + error.message };
    if (old) await removeUnusedFiles(supabase, [old.icon], [data.icon]);
  }

  await refreshAfterChange();
  redirect(`/stack?ok=${id === null ? "created" : "updated"}`);
}
