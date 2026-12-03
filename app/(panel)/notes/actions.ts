"use server";
// Acciones de Notas y tareas. Son datos privados: no hace falta avisar al
// portfolio, solo refrescar esta página del panel.
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { NoteTone } from "@/lib/types";

export interface ActionResult {
  error?: string;
}

const PATH = "/notes";
const TONES: NoteTone[] = ["lavender", "sky", "mint", "peach", "rose", "sand"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const fail = (msg: string, error: { message: string }) => ({ error: `${msg}: ${error.message}` });

// ── Tareas ──────────────────────────────────────────────────────────

export async function createTask(title: string, dueDate: string | null): Promise<ActionResult> {
  const clean = title.trim();
  if (!clean) return { error: "Escribe la tarea." };
  if (clean.length > 200) return { error: "La tarea es muy larga (máximo 200 caracteres)." };
  if (dueDate && !DATE_RE.test(dueDate)) return { error: "La fecha no es válida." };

  const supabase = await requireAdmin();
  const { error } = await supabase.from("tasks").insert({ title: clean, due_date: dueDate || null });
  if (error) return fail("No se pudo crear la tarea", error);

  revalidatePath(PATH);
  return {};
}

export async function toggleTask(id: number, done: boolean): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("tasks")
    .update({ done, completed_at: done ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) return fail("No se pudo actualizar la tarea", error);

  revalidatePath(PATH);
  return {};
}

export async function deleteTask(id: number): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) return fail("No se pudo eliminar la tarea", error);

  revalidatePath(PATH);
  return {};
}

export async function clearCompletedTasks(): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("tasks").delete().eq("done", true);
  if (error) return fail("No se pudieron borrar las tareas hechas", error);

  revalidatePath(PATH);
  return {};
}

// ── Notas ───────────────────────────────────────────────────────────

export interface NoteInput {
  title: string;
  content: string;
  tone: NoteTone;
  pinned: boolean;
}

function validateNote(input: NoteInput): string | null {
  if (!input.title.trim() && !input.content.trim()) return "La nota está vacía.";
  if (input.title.length > 120) return "El título es muy largo (máximo 120 caracteres).";
  if (input.content.length > 10000) return "La nota es muy larga (máximo 10 000 caracteres).";
  if (!TONES.includes(input.tone)) return "Color no válido.";
  return null;
}

/** Crea la nota si id es null; si no, la actualiza */
export async function saveNote(id: number | null, input: NoteInput): Promise<ActionResult> {
  const invalid = validateNote(input);
  if (invalid) return { error: invalid };

  const supabase = await requireAdmin();
  const row = {
    title: input.title.trim(),
    content: input.content.trim(),
    tone: input.tone,
    pinned: input.pinned,
  };

  const { error } =
    id === null
      ? await supabase.from("notes").insert(row)
      : await supabase.from("notes").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return fail("No se pudo guardar la nota", error);

  revalidatePath(PATH);
  return {};
}

export async function toggleNotePin(id: number, pinned: boolean): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("notes").update({ pinned }).eq("id", id);
  if (error) return fail("No se pudo fijar la nota", error);

  revalidatePath(PATH);
  return {};
}

export async function deleteNote(id: number): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("notes").delete().eq("id", id);
  if (error) return fail("No se pudo eliminar la nota", error);

  revalidatePath(PATH);
  return {};
}
