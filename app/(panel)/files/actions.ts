"use server";
// Borrar archivos desde el gestor. Por seguridad, el servidor vuelve a
// comprobar que NINGUNO esté en uso antes de borrar (no confía en la pantalla).
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { STORAGE_BUCKET } from "@/lib/media";
import { getStoredFiles } from "@/lib/storage-files";

export interface DeleteResult {
  error?: string;
  deleted?: number;
}

export async function deleteFiles(paths: string[]): Promise<DeleteResult> {
  if (!Array.isArray(paths) || paths.length === 0) return { error: "No elegiste archivos." };
  const supabase = await requireAdmin();

  let files;
  try {
    files = await getStoredFiles(supabase);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "No se pudo revisar los archivos." };
  }

  const byPath = new Map(files.map((f) => [f.path, f]));
  const inUse = paths.filter((p) => (byPath.get(p)?.usedIn.length ?? 0) > 0);
  if (inUse.length) {
    return { error: "Algunos archivos están en uso en tu portfolio y no se pueden borrar. Recarga la página." };
  }

  const existing = paths.filter((p) => byPath.has(p));
  if (existing.length === 0) return { deleted: 0 };

  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(existing);
  if (error) return { error: "No se pudieron borrar: " + error.message };

  revalidatePath("/files");
  return { deleted: existing.length };
}
