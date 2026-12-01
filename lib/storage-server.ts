// Limpieza de archivos en Supabase Storage (solo en el servidor).
import type { SupabaseClient } from "@supabase/supabase-js";
import { STORAGE_BUCKET, isOwnStorageUrl, storagePath } from "./media";

/**
 * Borra del bucket los archivos que ya no se usan.
 * Solo toca archivos de NUESTRO bucket: las imágenes antiguas de public/ nunca se borran.
 * Es "best effort": si falla, el contenido igual se guarda correctamente.
 */
export async function removeUnusedFiles(
  supabase: SupabaseClient,
  before: (string | null | undefined)[],
  after: (string | null | undefined)[] = []
) {
  const stillUsed = new Set(after.filter(Boolean));
  const paths = before
    .filter(isOwnStorageUrl)
    .filter((url) => !stillUsed.has(url))
    .map(storagePath);

  if (paths.length === 0) return;
  await supabase.storage.from(STORAGE_BUCKET).remove(paths);
}
