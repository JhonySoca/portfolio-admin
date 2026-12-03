"use client";
// Notas tipo "post-it": tarjetas de colores; al hacer clic se abren para editar.
import { useCallback, useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NotebookPen, Pin, Plus } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { EASE } from "@/components/motion/Reveal";
import { formatDate } from "@/lib/format";
import { TONES } from "@/lib/sections";
import { btnPrimary } from "@/lib/ui";
import type { Note } from "@/lib/types";
import { toggleNotePin } from "./actions";
import NoteEditor from "./NoteEditor";

// Fijadas primero; dentro de cada grupo, la editada más recientemente arriba
const byPinnedThenRecent = (a: Note, b: Note) =>
  Number(b.pinned) - Number(a.pinned) || b.updated_at.localeCompare(a.updated_at);

export default function NotesPanel({ notes }: { notes: Note[] }) {
  // undefined = editor cerrado · null = nota nueva · Note = editando esa nota
  const [editing, setEditing] = useState<Note | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const sorted = useMemo(() => [...notes].sort(byPinnedThenRecent), [notes]);

  const togglePin = (note: Note) =>
    startTransition(async () => {
      const result = await toggleNotePin(note.id, !note.pinned);
      if (result.error) setError(result.error);
    });

  const closeEditor = useCallback(() => setEditing(undefined), []);
  const closeError = useCallback(() => setError(null), []);

  return (
    <section className="rounded-4xl bg-card p-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-sand text-sand-ink">
            <NotebookPen className="size-[18px]" />
          </span>
          <div>
            <h2 className="font-semibold tracking-tight">Notas</h2>
            <p className="text-sm text-muted">
              {notes.length} {notes.length === 1 ? "nota" : "notas"}
            </p>
          </div>
        </div>
        <button type="button" onClick={() => setEditing(null)} className={`${btnPrimary} h-10 px-4`}>
          <Plus className="size-4" /> Nueva nota
        </button>
      </header>

      {sorted.length === 0 ? (
        <button
          type="button"
          onClick={() => setEditing(null)}
          className="mt-5 flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-line py-14 text-sm text-faint transition hover:border-ink/15 hover:text-muted"
        >
          <NotebookPen className="size-6" />
          Escribe tu primera nota: ideas, pendientes del portfolio, enlaces...
        </button>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {sorted.map((note) => {
              const tone = TONES[note.tone];
              return (
                <motion.li
                  key={note.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className={`group relative flex min-h-36 flex-col rounded-3xl p-5 transition hover:-translate-y-0.5 ${tone.bg}`}
                >
                  {/* Toda la tarjeta abre el editor */}
                  <button
                    type="button"
                    onClick={() => setEditing(note)}
                    className="absolute inset-0 rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
                    aria-label={`Editar nota ${note.title || "sin título"}`}
                  />
                  {note.title && <h3 className={`pr-8 font-semibold leading-snug ${tone.ink}`}>{note.title}</h3>}
                  {note.content && (
                    <p className="mt-1.5 line-clamp-6 whitespace-pre-line break-words text-sm leading-relaxed text-ink/75">
                      {note.content}
                    </p>
                  )}
                  <p className="mt-auto pt-4 text-xs text-ink/45">{formatDate(note.updated_at)}</p>

                  <button
                    type="button"
                    onClick={() => togglePin(note)}
                    aria-label={note.pinned ? "Desfijar nota" : "Fijar nota arriba"}
                    title={note.pinned ? "Desfijar" : "Fijar arriba"}
                    className={`absolute right-3 top-3 z-10 inline-flex size-8 items-center justify-center rounded-full transition hover:bg-white/60 ${
                      note.pinned ? tone.ink : "text-ink/35 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                    }`}
                  >
                    <Pin className="size-4" fill={note.pinned ? "currentColor" : "none"} />
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <NoteEditor note={editing} onClose={closeEditor} />
      <ConfirmDialog
        open={error !== null}
        variant="error"
        title="No se pudo completar"
        description={error ?? ""}
        confirmLabel="Entendido"
        cancelLabel={null}
        onConfirm={closeError}
        onClose={closeError}
      />
    </section>
  );
}
