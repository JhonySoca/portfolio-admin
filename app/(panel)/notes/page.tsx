import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/motion/Reveal";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/format";
import type { Note, Task } from "@/lib/types";
import TasksPanel from "./TasksPanel";
import NotesPanel from "./NotesPanel";

export const metadata: Metadata = { title: "Notas y tareas" };

export default async function NotesPage() {
  const supabase = await createClient();
  const [tasksRes, notesRes] = await Promise.all([
    supabase.from("tasks").select("*").order("created_at", { ascending: false }),
    supabase.from("notes").select("*").order("updated_at", { ascending: false }),
  ]);

  const error = tasksRes.error ?? notesRes.error;

  return (
    <>
      <PageHeader
        eyebrow="Herramientas"
        title="Notas y tareas"
        description="Tu espacio privado para organizarte. Nada de esto aparece en el portfolio."
      />

      {error ? (
        <Reveal className="rounded-4xl bg-card p-6">
          <p className="font-semibold">Falta un paso en Supabase</p>
          <p className="mt-1.5 max-w-xl text-sm text-muted">
            No se encontraron las tablas de notas y tareas. Ejecuta el archivo{" "}
            <code className="rounded bg-field px-1.5 py-0.5 text-ink">supabase/notes-tasks.sql</code> en el SQL
            Editor de Supabase y recarga esta página.
          </p>
          <p className="mt-3 text-xs text-faint">Detalle: {error.message}</p>
        </Reveal>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <Reveal index={0}>
            <TasksPanel tasks={(tasksRes.data ?? []) as Task[]} today={todayISO()} />
          </Reveal>
          <Reveal index={1}>
            <NotesPanel notes={(notesRes.data ?? []) as Note[]} />
          </Reveal>
        </div>
      )}
    </>
  );
}
