"use client";
// Bandeja de mensajes: lista a la izquierda y el mensaje abierto a la derecha.
// En el celular se ve uno a la vez (lista → mensaje → volver).
// Al abrir un mensaje no leído se marca como leído automáticamente.
import { useCallback, useMemo, useOptimistic, useState, useTransition } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Inbox as InboxIcon, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { formatFull, formatShort } from "@/lib/format";
import { btnPrimary, btnSecondary } from "@/lib/ui";
import type { Message } from "@/lib/types";
import { deleteMessage, setMessageRead, type ActionResult } from "./actions";

type Change = { type: "read"; id: number; read: boolean } | { type: "delete"; id: number };

function applyChange(messages: Message[], change: Change): Message[] {
  if (change.type === "delete") return messages.filter((m) => m.id !== change.id);
  return messages.map((m) => (m.id === change.id ? { ...m, read: change.read } : m));
}

// Color de la inicial según el nombre (siempre el mismo para la misma persona)
const AVATAR_TONES = [
  "bg-lavender text-lavender-ink",
  "bg-sky text-sky-ink",
  "bg-mint text-mint-ink",
  "bg-peach text-peach-ink",
  "bg-rose text-rose-ink",
  "bg-sand text-sand-ink",
];
function avatarTone(name: string) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

function Avatar({ name, size = "size-10" }: { name: string; size?: string }) {
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarTone(name)}`}>
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export default function Inbox({ messages }: { messages: Message[] }) {
  const [items, apply] = useOptimistic(messages, applyChange);
  const [, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const unreadCount = useMemo(() => items.filter((m) => !m.read).length, [items]);
  const visible = filter === "unread" ? items.filter((m) => !m.read) : items;
  const selected = items.find((m) => m.id === selectedId) ?? null;

  const run = (change: Change, action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      apply(change);
      const result = await action();
      if (result.error) setError(result.error);
    });

  const open = (message: Message) => {
    setSelectedId(message.id);
    if (!message.read) run({ type: "read", id: message.id, read: true }, () => setMessageRead(message.id, true));
  };

  const remove = () => {
    if (!selected) return;
    const { id } = selected;
    setConfirmDelete(false);
    setSelectedId(null);
    run({ type: "delete", id }, () => deleteMessage(id));
  };

  const closeDelete = useCallback(() => setConfirmDelete(false), []);
  const closeError = useCallback(() => setError(null), []);

  const replyHref = selected
    ? `mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`
    : "#";

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* ───── Lista ───── */}
      <section className={`rounded-4xl bg-card p-3 sm:p-4 ${selected ? "hidden lg:block" : ""}`}>
        <div className="flex items-center justify-between gap-2 px-2 pb-3 pt-1">
          <div className="inline-flex rounded-full bg-field p-1 text-sm" role="tablist">
            {([
              ["all", "Todos", items.length],
              ["unread", "No leídos", unreadCount],
            ] as const).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                onClick={() => setFilter(key)}
                className="relative rounded-full px-3.5 py-1.5 font-medium"
              >
                {filter === key && (
                  <motion.span
                    layoutId="inbox-filter"
                    className="absolute inset-0 rounded-full bg-card shadow-sm"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className={`relative ${filter === key ? "text-ink" : "text-muted"}`}>
                  {label} <span className="tabular-nums text-faint">{count}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center text-sm text-faint">
            <InboxIcon className="size-7" strokeWidth={1.5} />
            {items.length === 0
              ? "Aún no tienes mensajes. Cuando alguien use el formulario Contact Me de tu portfolio, aparecerá aquí."
              : "No tienes mensajes sin leer."}
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {visible.map((m) => {
              const active = m.id === selectedId;
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => open(m)}
                    aria-current={active ? "true" : undefined}
                    className={`flex w-full items-start gap-3 rounded-3xl px-3 py-3 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-accent/30 ${
                      active ? "bg-field" : "hover:bg-field/70"
                    }`}
                  >
                    <Avatar name={m.name} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={`truncate text-sm ${m.read ? "text-muted" : "font-semibold text-ink"}`}>
                          {m.name}
                        </span>
                        <span className={`shrink-0 text-xs ${m.read ? "text-faint" : "font-medium text-accent"}`}>
                          {formatShort(m.created_at)}
                        </span>
                      </span>
                      <span className={`mt-0.5 block truncate text-sm ${m.read ? "text-muted" : "font-medium text-ink"}`}>
                        {m.subject}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-faint">{m.message}</span>
                    </span>
                    {!m.read && <span className="mt-2 size-2 shrink-0 rounded-full bg-accent" aria-label="No leído" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* ───── Mensaje abierto ───── */}
      <section className={`rounded-4xl bg-card p-6 sm:p-8 ${selected ? "" : "hidden lg:block"}`}>
        {selected ? (
          <motion.article
            key={selected.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink lg:hidden"
            >
              <ArrowLeft className="size-4" /> Volver a la bandeja
            </button>

            <h2 className="text-xl font-semibold leading-snug tracking-tight sm:text-2xl">{selected.subject}</h2>

            <div className="mt-5 flex items-center gap-3 border-b border-line pb-5">
              <Avatar name={selected.name} size="size-11" />
              <div className="min-w-0">
                <p className="truncate font-medium">{selected.name}</p>
                <a href={`mailto:${selected.email}`} className="block truncate text-sm text-accent hover:underline">
                  {selected.email}
                </a>
              </div>
              <p className="ml-auto hidden shrink-0 text-right text-xs text-faint sm:block">{formatFull(selected.created_at)}</p>
            </div>
            <p className="mt-3 text-xs text-faint sm:hidden">{formatFull(selected.created_at)}</p>

            <p className="mt-5 whitespace-pre-line break-words text-[15px] leading-relaxed text-ink/85">{selected.message}</p>

            <div className="mt-8 flex flex-wrap items-center gap-2">
              <a href={replyHref} className={btnPrimary}>
                <Reply className="size-4" /> Responder
              </a>
              <button
                type="button"
                onClick={() => {
                  run({ type: "read", id: selected.id, read: false }, () => setMessageRead(selected.id, false));
                  setSelectedId(null);
                }}
                className={btnSecondary}
              >
                <Mail className="size-4" /> Marcar como no leído
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="ml-auto inline-flex size-11 items-center justify-center rounded-full text-muted transition hover:bg-rose hover:text-rose-ink"
                title="Eliminar mensaje"
                aria-label="Eliminar mensaje"
              >
                <Trash2 className="size-[18px]" />
              </button>
            </div>
          </motion.article>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center gap-2 text-center text-sm text-faint">
            <MailOpen className="size-8" strokeWidth={1.5} />
            Elige un mensaje para leerlo.
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmDelete}
        title="¿Eliminar este mensaje?"
        description={selected ? `El mensaje de ${selected.name} se eliminará. Esta acción no se puede deshacer.` : ""}
        onConfirm={remove}
        onClose={closeDelete}
      />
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
    </div>
  );
}
