// Utilidades para imágenes, videos y archivos.
import { PORTFOLIO_URL } from "./sections";

export const STORAGE_BUCKET = "portfolio";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const PUBLIC_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/`;

/**
 * Devuelve una URL que el navegador pueda mostrar.
 * Los archivos antiguos se guardaron como "/proyectos/x.png" (viven en la carpeta
 * public/ del portfolio), así que les anteponemos la URL del portfolio.
 */
export function mediaUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${PORTFOLIO_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function isVideo(path: string | null | undefined): boolean {
  return !!path && /\.(mp4|webm|mov)(\?.*)?$/i.test(path);
}

export function isPdf(path: string | null | undefined): boolean {
  return !!path && /\.pdf(\?.*)?$/i.test(path);
}

/** ¿El archivo está en NUESTRO bucket de Supabase? (los de public/ del portfolio no) */
export function isOwnStorageUrl(url: string | null | undefined): url is string {
  return !!url && !!SUPABASE_URL && url.startsWith(PUBLIC_PREFIX);
}

/** Convierte la URL pública en la ruta interna del bucket (lo que pide storage.remove) */
export function storagePath(url: string): string {
  return decodeURIComponent(url.slice(PUBLIC_PREFIX.length));
}

/** Nombre de archivo seguro y único: "1733000000000-mi-foto.png" */
export function safeFileName(original: string): string {
  const dot = original.lastIndexOf(".");
  const ext = dot > 0 ? original.slice(dot + 1).toLowerCase() : "bin";
  const base = (dot > 0 ? original.slice(0, dot) : original)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50) || "archivo";
  return `${Date.now()}-${base}.${ext}`;
}
