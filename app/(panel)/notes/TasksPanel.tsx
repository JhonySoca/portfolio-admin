"use client";
// Lista de tareas: agregar, marcar como hecha, borrar.
// Usa useOptimistic: el cambio se ve AL INSTANTE en pantalla y luego se
// confirma con Supabase. Si falla, React vuelve al estado real solo.
import { useCallback, useMemo, useOptimistic, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ListChecks, Plus, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { inputClass } from "@/components/form/Fields";
import { EASE } from "@/components/motion/Reveal";
import { formatDay } from "@/lib/format";
import type { Task } from "@/lib/types";
import { clearCompletedTasks, createTask, deleteTask, toggleTask, type ActionResult } from "./actions";

type Change =
  | { type: "add"; task: Task }
  | { type: "toggle"; id: number; done: boolean }
  | { type: "delete"; id: number }
  | { type: "clear" };

function applyChange(tasks: Task[], change: Change): Task[] {
  switch (change.type) {
    case "add":
      return [change.task, ...tasks];
    case "toggle":
      return tasks.map((t) =>
        t.id === change.id ? { ...t, done: change.done, completed_at: change.done ? new Date().toISOString() : null } : t,
      );
    case "delete":
      return tasks.filter((t) => t.id !== change.id);
    case "clear":
      return tasks.filter((t) => !t.done);
  }
}

// Pendientes: primero las que tienen fecha más cercana; las sin fecha al final
const byDue = (a: Task, b: Task) =>
  (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || b.created_at.localeCompare(a.created_at);
// Hechas: la última completada arriba
const byCompleted = (a: Task, b: Task) => (b.completed_at ?? "").localeCompare(a.completed_at ?? "");

function DueChip({ date, today, done }: { date: string; today: string; done: boolean }) {
  const overdue = !done && date < today;
  const isToday = date === today;
  const text = overdue ? `Vencida · ${formatDay(date)}` : isToday ? "Hoy" : formatDay(date);
  const tone = done ? "bg-field text-faint" : overdue ? "bg-rose text-rose-ink" : isToday ? "bg-peach text-peach-ink" : "bg-field text-muted";
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>{text}</span>;
}

export default function TasksPanel({ tasks, today }: { tasks: Task[]; today: string }) {
  const [items, apply] = useOptimistic(tasks, applyChange);
  const [, startTransition] = useTransition();
  const [tab, setTab] = useState<"pending" | "done">("pending");
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [toDelete, setToDelete] = useState<Task | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const pending = useMemo(() => items.filter((t) => !t.done).sort(byDue), [items]);
  const done = useMemo(() => items.filter((t) => t.done).sort(byCompleted), [items]);
  const visible = tab === "pending" ? pending : done;

  const run = (change: Change, action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      apply(change);
      const result = await action();
      if (result.error) setError(result.error);
    });

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return inputRef.current?.focus();
    const dueDate = due || null;
    const temp: Task = {
      id: -Date.now(), // id temporal negativo hasta que Supabase devuelva el real
      title: clean,
      done: false,
      due_date: dueDate,
      created_at: new Date().toISOString(),
      completed_at: null,
    };
    setTitle("");
    setDue("");
    setTab("pending");
    run({ type: "add", task: temp }, () => createTask(clean, dueDate));
  };

  const closeError = useCallback(() => setError(null), []);
  const closeClear = useCallback(() => setConfirmClear(false), []);
  const closeDelete = useCallback(() => setToDelete(null), []);

  return (
    <section className="flex flex-col rounded-4xl bg-card p-6">
      <header className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-mint text-mint-ink">
          <ListChecks className="size-[18px]" />
        </span>
        <div>
          <h2 className="font-semibold tracking-tight">Tareas</h2>
          <p className="text-sm text-muted">
            {pending.length === 0 ? "Todo al día" : `${pending.length} ${pending.length === 1 ? "pendiente" : "pendientes"}`}
          </p>
        </div>
      </header>

      {/* Agregar tarea */}
      <form onSubmit={add} className="mt-5 flex flex-wrap gap-2">
        <input
          ref={inputRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder="Nueva tarea..."
          aria-label="Nueva tarea"
          className={`${inputClass} min-w-0 flex-1 basis-48`}
        />
        <input
          type="date"
          value={due}
          min={today}
          onChange={(e) => setDue(e.target.value)}
          aria-label="Fecha límite (opcional)"
          title="Fecha límite (opcional)"
          className={`${inputClass} w-auto text-sm ${due ? "" : "text-faint"}`}
        />
        <button
          type="submit"
          aria-label="Agregar tarea"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-ink/85"
        >
          <Plus className="size-[18px]" />
        </button>
      </form>

      {/* Pestañas */}
      <div className="mt-5 flex items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-field p-1 text-sm" role="tablist">
          {([
            ["pending", "Pendientes", pending.length],
            ["done", "Hechas", done.length],
          ] as const).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className="relative rounded-full px-3.5 py-1.5 font-medium"
            >
              {tab === key && (
                <motion.span
                  layoutId="task-tab"
                  className="absolute inset-0 rounded-full bg-card shadow-sm"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className={`relative ${tab === key ? "text-ink" : "text-muted"}`}>
                {label} <span className="tabular-nums text-faint">{count}</span>
              </span>
            </button>
          ))}
        </div>
        {tab === "done" && done.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="text-sm text-muted transition hover:text-rose-ink"
          >
            Borrar hechas
          </button>
        )}
      </div>

      {/* Lista */}
      <ul className="mt-3 flex-1">
        <AnimatePresence initial={false}>
          {visible.map((task) => (
            <motion.li
              key={task.id}
              layout
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 16, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: EASE }}
              className="group flex items-center gap-3 border-b border-line py-3 last:border-0"
            >
              <button
                type="button"
                onClick={() => run({ type: "toggle", id: task.id, done: !task.done }, () => toggleTask(task.id, !task.done))}
                disabled={task.id < 0}
                aria-label={task.done ? "Marcar como pendiente" : "Marcar como hecha"}
                className={`flex size-[22px] shrink-0 items-center justify-center rounded-full border-2 transition ${
                  task.done ? "border-mint-ink bg-mint-ink text-white" : "border-line hover:border-mint-ink"
                }`}
              >
                {task.done && <Check className="size-3" strokeWidth={3} />}
              </button>
              <span className={`min-w-0 flex-1 break-words text-[15px] ${task.done ? "text-faint line-through" : "text-ink"}`}>
                {task.title}
              </span>
              {task.due_date && <DueChip date={task.due_date} today={today} done={task.done} />}
              <button
                type="button"
                onClick={() => setToDelete(task)}
                disabled={task.id < 0}
                aria-label="Eliminar tarea"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-faint transition hover:bg-rose hover:text-rose-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
              >
                <Trash2 className="size-4" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {visible.length === 0 && (
        <p className="py-10 text-center text-sm text-faint">
          {tab === "pending" ? "No tienes tareas pendientes." : "Aún no has completado tareas."}
        </p>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="¿Eliminar esta tarea?"
        description={toDelete ? `"${toDelete.title}" se eliminará. Esta acción no se puede deshacer.` : ""}
        onConfirm={() => {
          if (!toDelete) return;
          const { id } = toDelete;
          setToDelete(null);
          run({ type: "delete", id }, () => deleteTask(id));
        }}
        onClose={closeDelete}
      />
      <ConfirmDialog
        open={confirmClear}
        title="¿Borrar las tareas hechas?"
        description={`Se eliminarán ${done.length} ${done.length === 1 ? "tarea completada" : "tareas completadas"}.`}
        confirmLabel="Borrar"
        onConfirm={() => {
          setConfirmClear(false);
          run({ type: "clear" }, clearCompletedTasks);
        }}
        onClose={closeClear}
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
    </section>
  );
}
