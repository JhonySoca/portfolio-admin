// Subida de archivos DESDE EL NAVEGADOR directo a Supabase Storage.
// Así los archivos grandes (videos) no pasan por el servidor de Vercel.
// La regla del bucket solo permite subir a un administrador con sesión iniciada.
import { createClient } from "@/lib/supabase/client";
import { STORAGE_BUCKET, safeFileName } from "./media";

export type FileKind = "image" | "media" | "pdf";

const RULES: Record<FileKind, { accept: string; maxMB: number; test: (type: string) => boolean; label: string }> = {
  image: {
    accept: "image/png,image/jpeg,image/webp,image/gif,image/svg+xml",
    maxMB: 10,
    test: (t) => t.startsWith("image/"),
    label: "una imagen (PNG, JPG, WEBP, GIF o SVG)",
  },
  media: {
    accept: "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm",
    maxMB: 50,
    test: (t) => t.startsWith("image/") || t === "video/mp4" || t === "video/webm",
    label: "una imagen o un video (MP4/WEBM)",
  },
  pdf: {
    accept: "application/pdf",
    maxMB: 10,
    test: (t) => t === "application/pdf",
    label: "un archivo PDF",
  },
};

export const acceptFor = (kind: FileKind) => RULES[kind].accept;

/** Comprueba tipo y tamaño. Devuelve un mensaje de error o null si está bien. */
export function validateFile(file: File, kind: FileKind): string | null {
  const rule = RULES[kind];
  if (!rule.test(file.type)) return `"${file.name}" no es válido: debe ser ${rule.label}.`;
  if (file.size > rule.maxMB * 1024 * 1024) return `"${file.name}" pesa más de ${rule.maxMB} MB.`;
  return null;
}

/** Sube el archivo a la carpeta indicada y devuelve su URL pública */
export async function uploadFile(file: File, folder: string): Promise<string> {
  const supabase = createClient();
  const path = `${folder}/${safeFileName(file.name)}`;

  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, {
    cacheControl: "31536000", // el nombre es único, se puede cachear 1 año
    upsert: false,
    contentType: file.type,
  });
  if (error) throw new Error(`No se pudo subir "${file.name}": ${error.message}`);

  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
