// Gestor de archivos (solo servidor): lista el bucket y averigua qué archivo
// usa cada parte del portfolio.
import type { SupabaseClient } from "@supabase/supabase-js";
import { STORAGE_BUCKET, isOwnStorageUrl } from "./media";

/** Límite de Storage del plan gratis de Supabase */
export const STORAGE_LIMIT_BYTES = 1024 ** 3; // 1 GB

export interface StoredFile {
  path: string; // "projects/1733000000000-foto.png"
  url: string; // URL pública
  folder: string; // "projects"
  name: string; // "foto.png" (sin el número del inicio)
  size: number; // bytes
  type: string; // "image/png"
  createdAt: string;
  usedIn: string[]; // ["Proyecto: Mi web", ...]; vacío = sin usar
}

/** Lista todos los archivos del bucket, entrando en cada carpeta */
async function listAll(supabase: SupabaseClient, prefix = ""): Promise<Omit<StoredFile, "url" | "usedIn">[]> {
  const files: Omit<StoredFile, "url" | "usedIn">[] = [];
  const PAGE = 1000;

  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .list(prefix, { limit: PAGE, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(error.message);
    if (!data?.length) break;

    for (const entry of data) {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      // Las carpetas vienen sin id: entramos en ellas
      if (entry.id === null) {
        files.push(...(await listAll(supabase, path)));
        continue;
      }
      if (entry.name === ".emptyFolderPlaceholder") continue;
      files.push({
        path,
        folder: prefix.split("/")[0] || "(raíz)",
        name: entry.name.replace(/^\d{10,}-/, ""),
        size: Number(entry.metadata?.size ?? 0),
        type: String(entry.metadata?.mimetype ?? ""),
        createdAt: entry.created_at ?? "",
      });
    }
    if (data.length < PAGE) break;
  }
  return files;
}

/** Mapa URL → dónde se usa ("Proyecto: Mi web"), leyendo todas las tablas */
async function usageMap(supabase: SupabaseClient): Promise<Map<string, string[]>> {
  const usage = new Map<string, string[]>();
  const add = (url: unknown, label: string) => {
    if (!isOwnStorageUrl(typeof url === "string" ? url : null)) return;
    const list = usage.get(url as string) ?? [];
    if (!list.includes(label)) list.push(label);
    usage.set(url as string, list);
  };

  const [projects, infra, stacks, certs, profile] = await Promise.all([
    supabase.from("projects").select("title, cover_image, gallery"),
    supabase.from("infrastructure").select("title, cover_image, media"),
    supabase.from("stacks").select("name, icon"),
    supabase.from("certificates").select("title, image"),
    supabase.from("profile").select("profile_photo, cv_file").eq("id", 1).maybeSingle(),
  ]);

  const failed = [projects, infra, stacks, certs, profile].find((r) => r.error);
  // Si no podemos saber qué se usa, NO marcamos nada como "sin usar" (sería peligroso)
  if (failed?.error) throw new Error("No se pudo revisar qué archivos están en uso: " + failed.error.message);

  for (const p of projects.data ?? []) {
    add(p.cover_image, `Proyecto: ${p.title}`);
    for (const g of p.gallery ?? []) add(g, `Proyecto: ${p.title}`);
  }
  for (const i of infra.data ?? []) {
    add(i.cover_image, `Infraestructura: ${i.title}`);
    for (const m of i.media ?? []) add(m, `Infraestructura: ${i.title}`);
  }
  for (const s of stacks.data ?? []) add(s.icon, `Tech Stack: ${s.name}`);
  for (const c of certs.data ?? []) add(c.image, `Certificado: ${c.title}`);
  if (profile.data) {
    add(profile.data.profile_photo, "Perfil: foto");
    add(profile.data.cv_file, "Perfil: CV");
  }
  return usage;
}

/** Todos los archivos con su URL y dónde se usan (los más recientes primero) */
export async function getStoredFiles(supabase: SupabaseClient): Promise<StoredFile[]> {
  const [files, usage] = await Promise.all([listAll(supabase), usageMap(supabase)]);
  return files
    .map((f) => {
      const url = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(f.path).data.publicUrl;
      return { ...f, url, usedIn: usage.get(url) ?? [] };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
