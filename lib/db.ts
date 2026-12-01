// Consultas auxiliares para el servidor (no son Server Actions: no se exponen al navegador).
import { createClient } from "@/lib/supabase/server";
import type { ContentTable } from "@/lib/types";

/** Siguiente posición libre al crear un elemento nuevo (queda al final de la lista) */
export async function nextSortOrder(table: ContentTable): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase
    .from(table)
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  return ((data?.sort_order as number | undefined) ?? 0) + 1;
}
