"use server";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { refreshAfterChange } from "@/lib/revalidate";
import { removeUnusedFiles } from "@/lib/storage-server";
import { getInt, getOptionalText, Validator, type FormState } from "@/lib/form";

/** Guarda tu perfil (es una sola fila con id = 1) */
export async function saveProfile(formData: FormData): Promise<FormState> {
  const data = {
    full_name: getOptionalText(formData, "full_name"),
    headline: getOptionalText(formData, "headline"),
    home_description: getOptionalText(formData, "home_description"),
    about_text: getOptionalText(formData, "about_text"),
    profile_photo: getOptionalText(formData, "profile_photo"),
    cv_file: getOptionalText(formData, "cv_file"),
    github_url: getOptionalText(formData, "github_url"),
    linkedin_url: getOptionalText(formData, "linkedin_url"),
    years_experience: getInt(formData, "years_experience", 0),
  };

  const v = new Validator()
    .required("full_name", data.full_name, "Tu nombre")
    .required("headline", data.headline, "El subtítulo")
    .required("profile_photo", data.profile_photo, "La foto de perfil")
    .url("github_url", data.github_url, "El enlace de GitHub")
    .url("linkedin_url", data.linkedin_url, "El enlace de LinkedIn")
    .check(data.years_experience >= 0 && data.years_experience <= 60, "years_experience", "Escribe un número entre 0 y 60.");
  if (!v.ok) return v.toState();

  const supabase = await requireAdmin();
  const { data: old } = await supabase
    .from("profile")
    .select("profile_photo, cv_file")
    .eq("id", 1)
    .maybeSingle();

  const { error } = await supabase
    .from("profile")
    .upsert({ id: 1, ...data, updated_at: new Date().toISOString() });
  if (error) return { error: "No se pudo guardar: " + error.message };

  if (old) {
    await removeUnusedFiles(supabase, [old.profile_photo, old.cv_file], [data.profile_photo, data.cv_file]);
  }

  await refreshAfterChange();
  redirect("/profile?ok=updated");
}
