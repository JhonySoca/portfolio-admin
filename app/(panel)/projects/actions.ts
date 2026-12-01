"use server";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { refreshAfterChange } from "@/lib/revalidate";
import { removeUnusedFiles } from "@/lib/storage-server";
import { nextSortOrder } from "@/lib/db";
import { getList, getOptionalText, getText, Validator, type FormState } from "@/lib/form";

/** Crea (id = null) o actualiza (id = número) un proyecto */
export async function saveProject(id: number | null, formData: FormData): Promise<FormState> {
  // 1. Leer los datos del formulario
  const data = {
    title: getText(formData, "title"),
    description: getText(formData, "description"),
    cover_image: getOptionalText(formData, "cover_image"),
    gallery: getList(formData, "gallery"),
    technologies: getList(formData, "technologies"),
    features: getList(formData, "features"),
    live_demo_url: getOptionalText(formData, "live_demo_url"),
    github_url: getOptionalText(formData, "github_url"),
  };

  // 2. Validar
  const v = new Validator()
    .required("title", data.title, "El título")
    .maxLength("title", data.title, 120, "El título")
    .required("description", data.description, "La descripción")
    .required("cover_image", data.cover_image, "La imagen de portada")
    .url("live_demo_url", data.live_demo_url, "El enlace de la demo")
    .url("github_url", data.github_url, "El enlace de GitHub");
  if (!v.ok) return v.toState();

  // 3. Guardar en Supabase
  const supabase = await requireAdmin();

  if (id === null) {
    const { error } = await supabase
      .from("projects")
      .insert({ ...data, sort_order: await nextSortOrder("projects") });
    if (error) return { error: "No se pudo crear: " + error.message };
  } else {
    const { data: old } = await supabase
      .from("projects")
      .select("cover_image, gallery")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("projects").update(data).eq("id", id);
    if (error) return { error: "No se pudo guardar: " + error.message };

    // Borra de Storage las imágenes que reemplazaste o quitaste
    if (old) {
      await removeUnusedFiles(
        supabase,
        [old.cover_image, ...(old.gallery ?? [])],
        [data.cover_image, ...data.gallery]
      );
    }
  }

  // 4. Actualizar panel y portfolio, y volver a la lista
  await refreshAfterChange();
  redirect(`/projects?ok=${id === null ? "created" : "updated"}`);
}
