"use server";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { refreshAfterChange } from "@/lib/revalidate";
import { removeUnusedFiles } from "@/lib/storage-server";
import { nextSortOrder } from "@/lib/db";
import { getOptionalText, getText, Validator, type FormState } from "@/lib/form";

/** Crea (id = null) o actualiza un certificado */
export async function saveCertificate(id: number | null, formData: FormData): Promise<FormState> {
  const data = {
    title: getText(formData, "title"),
    issuer: getOptionalText(formData, "issuer"),
    image: getOptionalText(formData, "image"),
  };

  const v = new Validator()
    .required("title", data.title, "El título")
    .maxLength("title", data.title, 120, "El título")
    .required("image", data.image, "La imagen del certificado");
  if (!v.ok) return v.toState();

  const supabase = await requireAdmin();

  if (id === null) {
    const { error } = await supabase
      .from("certificates")
      .insert({ ...data, sort_order: await nextSortOrder("certificates") });
    if (error) return { error: "No se pudo crear: " + error.message };
  } else {
    const { data: old } = await supabase.from("certificates").select("image").eq("id", id).maybeSingle();
    const { error } = await supabase.from("certificates").update(data).eq("id", id);
    if (error) return { error: "No se pudo guardar: " + error.message };
    if (old) await removeUnusedFiles(supabase, [old.image], [data.image]);
  }

  await refreshAfterChange();
  redirect(`/certificates?ok=${id === null ? "created" : "updated"}`);
}
