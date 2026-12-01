"use server";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { refreshAfterChange } from "@/lib/revalidate";
import { removeUnusedFiles } from "@/lib/storage-server";
import { nextSortOrder } from "@/lib/db";
import { isVideo } from "@/lib/media";
import { getList, getOptionalText, getText, Validator, type FormState } from "@/lib/form";

/** Crea (id = null) o actualiza un caso de infraestructura */
export async function saveInfrastructure(id: number | null, formData: FormData): Promise<FormState> {
  const data = {
    title: getText(formData, "title"),
    category: getText(formData, "category"),
    summary: getText(formData, "summary"),
    location: getOptionalText(formData, "location"),
    role: getOptionalText(formData, "role"),
    tools: getList(formData, "tools"),
    highlights: getList(formData, "highlights"),
    cover_image: getOptionalText(formData, "cover_image"),
    media: getList(formData, "media"),
  };

  const v = new Validator()
    .required("title", data.title, "El título")
    .maxLength("title", data.title, 120, "El título")
    .required("category", data.category, "La categoría")
    .required("summary", data.summary, "El resumen")
    .required("cover_image", data.cover_image, "La imagen de la tarjeta")
    .check(data.media.length <= 3, "media", "La galería admite como máximo 3 archivos.")
    .check(data.media.length === 0 || !isVideo(data.media[0]), "media", "El primer archivo de la galería debe ser una imagen.");
  if (!v.ok) return v.toState();

  const supabase = await requireAdmin();

  if (id === null) {
    const { error } = await supabase
      .from("infrastructure")
      .insert({ ...data, sort_order: await nextSortOrder("infrastructure") });
    if (error) return { error: "No se pudo crear: " + error.message };
  } else {
    const { data: old } = await supabase
      .from("infrastructure")
      .select("cover_image, media")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("infrastructure").update(data).eq("id", id);
    if (error) return { error: "No se pudo guardar: " + error.message };

    if (old) {
      await removeUnusedFiles(
        supabase,
        [old.cover_image, ...(old.media ?? [])],
        [data.cover_image, ...data.media]
      );
    }
  }

  await refreshAfterChange();
  redirect(`/infrastructure?ok=${id === null ? "created" : "updated"}`);
}
