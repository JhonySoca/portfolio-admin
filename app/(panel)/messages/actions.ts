"use server";
// Acciones de la Bandeja de mensajes. Se refresca todo el panel ("layout")
// para que el contador de no leídos de la barra lateral también cambie.
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export interface ActionResult {
  error?: string;
}

export async function setMessageRead(id: number, read: boolean): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("messages").update({ read }).eq("id", id);
  if (error) return { error: "No se pudo actualizar el mensaje: " + error.message };
  revalidatePath("/", "layout");
  return {};
}

export async function deleteMessage(id: number): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("messages").delete().eq("id", id);
  if (error) return { error: "No se pudo eliminar el mensaje: " + error.message };
  revalidatePath("/", "layout");
  return {};
}
