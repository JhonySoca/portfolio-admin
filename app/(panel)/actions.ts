"use server";
// Acciones comunes a todas las secciones con listas: eliminar y reordenar.
import { requireAdmin } from "@/lib/auth";
import { refreshAfterChange } from "@/lib/revalidate";
import { removeUnusedFiles } from "@/lib/storage-server";
import type { ContentTable } from "@/lib/types";

// Lista blanca: solo estas tablas se pueden tocar desde estas acciones
const TABLES: ContentTable[] = ["projects", "infrastructure", "stacks", "certificates", "experiences"];

// Columnas que guardan archivos (para borrarlos de Storage al eliminar)
const FILE_COLUMNS: Record<ContentTable, string[]> = {
  projects: ["cover_image", "gallery"],
  infrastructure: ["cover_image", "media"],
  stacks: ["icon"],
  certificates: ["image"],
  experiences: [],
};

export interface ActionResult {
  error?: string;
}

function assertTable(table: string): asserts table is ContentTable {
  if (!TABLES.includes(table as ContentTable)) throw new Error("Tabla no permitida");
}

/** Junta todas las URLs de archivos de una fila (columnas simples y listas) */
function filesOf(row: Record<string, unknown>, columns: string[]): string[] {
  return columns.flatMap((col) => {
    const value = row[col];
    if (Array.isArray(value)) return value.map(String);
    return typeof value === "string" ? [value] : [];
  });
}

export async function deleteItem(table: string, id: number): Promise<ActionResult> {
  assertTable(table);
  const supabase = await requireAdmin();

  const columns = FILE_COLUMNS[table];
  const { data: row } = await supabase
    .from(table)
    .select(columns.length ? columns.join(",") : "id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return { error: "No se pudo eliminar: " + error.message };

  if (row) await removeUnusedFiles(supabase, filesOf(row as unknown as Record<string, unknown>, columns));

  await refreshAfterChange();
  return {};
}

export async function moveItem(table: string, id: number, direction: "up" | "down"): Promise<ActionResult> {
  assertTable(table);
  const supabase = await requireAdmin();

  const { data: rows, error } = await supabase
    .from(table)
    .select("id, sort_order")
    .order("sort_order")
    .order("id");
  if (error || !rows) return { error: "No se pudo leer el orden actual." };

  const ids = rows.map((r) => r.id as number);
  const index = ids.indexOf(id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= ids.length) return {};

  // Intercambiamos posiciones y renumeramos 1, 2, 3... (corrige huecos o duplicados)
  [ids[index], ids[target]] = [ids[target], ids[index]];
  const updates = ids
    .map((rowId, i) => ({ id: rowId, sort_order: i + 1 }))
    .filter((u) => rows.find((r) => r.id === u.id)?.sort_order !== u.sort_order);

  for (const u of updates) {
    const { error: updateError } = await supabase
      .from(table)
      .update({ sort_order: u.sort_order })
      .eq("id", u.id);
    if (updateError) return { error: "No se pudo reordenar: " + updateError.message };
  }

  await refreshAfterChange();
  return {};
}
