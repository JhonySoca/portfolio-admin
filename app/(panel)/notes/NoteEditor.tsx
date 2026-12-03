"use client";
// Ventana para crear o editar una nota: título, texto, color y fijar.
// Pide confirmación al guardar, al eliminar y al cerrar con cambios sin guardar.
import { useCallback, useId, useRef, useState, useTransition } from "react";
import { Loader2, LogOut, Pin, Trash2 } from "lucide-react";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { TONES } from "@/lib/sections";
import { btnPrimary, btnSecondary } from "@/lib/ui";
import type { Note, NoteTone } from "@/lib/types";
import { deleteNote, saveNote } from "./actions";

const TONE_NAMES: Record<NoteTone, string> = {
  sand: "Arena",
  lavender: "Lavanda",
  sky: "Cielo",
  mint: "Menta",
  peach: "Durazno",
  rose: "Rosa",
};

type Confirm = "save" | "delete" | "discard" | null;

/** note: undefined = cerrado · null = nota nueva · Note = editar */
export default function NoteEditor({ note, onClose }: { note: Note | null | undefined; onClose: () => void }) {
  // Guardamos la última nota mostrada para que el contenido no desaparezca
  // mientras se anima el cierre de la ventana.
  const [shown, setShown] = useState<Note | null>(null);
  if (note !== undefined && note !== shown) setShown(note);

  const [locked, setLocked] = useState(false);
  // El formulario decide qué pasa al intentar cerrar (Esc, clic fuera):
  // si hay cambios sin guardar, pregunta antes.
  const requestClose = useRef<() => void>(onClose);

  return (
    <Modal open={note !== undefined} onClose={() => requestClose.current()} locked={locked} className="max-w-lg">
      <EditorForm
        key={shown?.id ?? "new"}
        note={shown}
        onClose={onClose}
        onLock={setLocked}
        registerClose={(fn) => (requestClose.current = fn)}
      />
    </Modal>
  );
}

function EditorForm({
  note,
  onClose,
  onLock,
  registerClose,
}: {
  note: Note | null;
  onClose: () => void;
  onLock: (locked: boolean) => void;
  registerClose: (fn: () => void) => void;
}) {
  const id = useId();
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [tone, setTone] = useState<NoteTone>(note?.tone ?? "sand");
  const [pinned, setPinned] = useState(note?.pinned ?? false);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirmState] = useState<Confirm>(null);
  const [pending, startTransition] = useTransition();

  const hasChanges =
    title !== (note?.title ?? "") ||
    content !== (note?.content ?? "") ||
    tone !== (note?.tone ?? "sand") ||
    pinned !== (note?.pinned ?? false);

  // Mientras hay una confirmación abierta, Esc solo cierra esa confirmación
  const setConfirm = (value: Confirm) => {
    setConfirmState(value);
    onLock(value !== null);
  };

  const requestClose = () => {
    if (hasChanges) setConfirm("discard");
    else onClose();
  };
  registerClose(requestClose);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return setError("Escribe un título o algo de texto.");
    setError(null);
    setConfirm("save");
  };

  const save = () =>
    startTransition(async () => {
      const result = await saveNote(note?.id ?? null, { title, content, tone, pinned });
      setConfirm(null);
      if (result.error) return setError(result.error);
      onClose();
    });

  const remove = () => {
    if (!note) return;
    startTransition(async () => {
      const result = await deleteNote(note.id);
      setConfirm(null);
      if (result.error) return setError(result.error);
      onClose();
    });
  };

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
    onLock(false);
  }, [onLock]);

  return (
    <form onSubmit={submit} aria-labelledby={`${id}-title`}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="text-sm font-medium text-muted">
          {note ? "Editar nota" : "Nueva nota"}
        </h2>
        <button
          type="button"
          onClick={() => setPinned((p) => !p)}
          aria-pressed={pinned}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm transition ${
            pinned ? `${TONES[tone].bg} ${TONES[tone].ink} font-medium` : "text-muted hover:bg-field"
          }`}
        >
          <Pin className="size-3.5" fill={pinned ? "currentColor" : "none"} />
          {pinned ? "Fijada" : "Fijar"}
        </button>
      </div>

      {/* Hoja de la nota con el color elegido */}
      <div className={`mt-4 rounded-3xl p-5 transition-colors ${TONES[tone].bg}`}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          placeholder="Título"
          aria-label="Título"
          autoFocus={!note}
          className={`w-full bg-transparent text-lg font-semibold outline-none placeholder:text-ink/30 ${TONES[tone].ink}`}
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={10000}
          rows={9}
          placeholder="Escribe aquí..."
          aria-label="Contenido"
          className="mt-2 w-full resize-none bg-transparent text-[15px] leading-relaxed text-ink/80 outline-none placeholder:text-ink/30"
        />
      </div>

      {/* Colores */}
      <fieldset className="mt-4 flex items-center gap-2">
        <legend className="sr-only">Color de la nota</legend>
        {(Object.keys(TONE_NAMES) as NoteTone[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTone(t)}
            aria-label={TONE_NAMES[t]}
            aria-pressed={tone === t}
            title={TONE_NAMES[t]}
            className={`size-7 rounded-full transition ${TONES[t].bg} ${
              tone === t ? "ring-2 ring-ink ring-offset-2" : "hover:scale-110"
            }`}
          />
        ))}
      </fieldset>

      {error && <p className="mt-4 rounded-2xl bg-rose px-4 py-2.5 text-sm text-rose-ink">{error}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {note && (
          <button
            type="button"
            onClick={() => setConfirm("delete")}
            disabled={pending}
            aria-label="Eliminar nota"
            title="Eliminar nota"
            className="inline-flex size-11 items-center justify-center rounded-full text-muted transition hover:bg-rose hover:text-rose-ink disabled:opacity-50"
          >
            <Trash2 className="size-[18px]" />
          </button>
        )}
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={requestClose} disabled={pending} className={btnSecondary}>
            Cancelar
          </button>
          <button type="submit" disabled={pending} className={btnPrimary}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            {pending ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirm === "save"}
        variant="confirm"
        title={note ? "¿Guardar los cambios?" : "¿Guardar la nota?"}
        description={note ? "La nota se actualizará con lo que escribiste." : "La nota se agregará a tu lista."}
        confirmLabel="Guardar"
        pending={pending}
        onConfirm={save}
        onClose={closeConfirm}
      />
      <ConfirmDialog
        open={confirm === "delete"}
        title="¿Eliminar esta nota?"
        description="Esta acción no se puede deshacer."
        pending={pending}
        onConfirm={remove}
        onClose={closeConfirm}
      />
      <ConfirmDialog
        open={confirm === "discard"}
        icon={LogOut}
        title="¿Salir sin guardar?"
        description="Tienes cambios que todavía no guardaste. Si sales ahora, se perderán."
        confirmLabel="Salir sin guardar"
        cancelLabel="Seguir editando"
        onConfirm={() => {
          closeConfirm();
          onClose();
        }}
        onClose={closeConfirm}
      />
    </form>
  );
}
