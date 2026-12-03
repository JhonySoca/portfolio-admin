"use client";
// Cuadrícula de archivos con filtros (todos / en uso / sin usar, por carpeta),
// copiar enlace, abrir y borrar los que no se usan.
import { useCallback, useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, ExternalLink, File, FileText, Film, FolderOpen, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { EASE } from "@/components/motion/Reveal";
import { formatBytes, formatDate } from "@/lib/format";
import { btnDanger, btnIcon } from "@/lib/ui";
import type { StoredFile } from "@/lib/storage-files";
import { deleteFiles } from "./actions";

type Filter = "all" | "used" | "unused";

const FOLDER_LABELS: Record<string, string> = {
  projects: "Projects",
  infrastructure: "Infrastructure",
  stacks: "Tech Stack",
  certificates: "Certificates",
  profile: "Profile",
};
const folderLabel = (folder: string) => FOLDER_LABELS[folder] ?? folder;

function Preview({ file }: { file: StoredFile }) {
  if (file.type.startsWith("image/")) {
    return <img src={file.url} alt="" loading="lazy" className="size-full object-contain p-3" />;
  }
  if (file.type.startsWith("video/")) {
    return (
      <>
        <video src={file.url} muted preload="metadata" className="size-full object-cover" />
        <Film className="absolute bottom-3 right-3 size-4 text-white drop-shadow" />
      </>
    );
  }
  const Icon = file.type === "application/pdf" ? FileText : File;
  return <Icon className="size-10 text-faint" strokeWidth={1.5} />;
}

function CopyButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className={btnIcon}
      title={copied ? "¡Copiado!" : "Copiar enlace"}
      aria-label="Copiar enlace"
    >
      {copied ? <Check className="size-4 text-mint-ink" /> : <Copy className="size-4" />}
    </button>
  );
}

export default function FilesBrowser({ files }: { files: StoredFile[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [folder, setFolder] = useState<string>("all");
  const [toDelete, setToDelete] = useState<StoredFile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const folders = useMemo(() => [...new Set(files.map((f) => f.folder))].sort(), [files]);
  const unused = useMemo(() => files.filter((f) => f.usedIn.length === 0), [files]);

  const visible = files.filter(
    (f) =>
      (folder === "all" || f.folder === folder) &&
      (filter === "all" || (filter === "used" ? f.usedIn.length > 0 : f.usedIn.length === 0)),
  );

  const counts: Record<Filter, number> = {
    all: files.length,
    used: files.length - unused.length,
    unused: unused.length,
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    startTransition(async () => {
      const result = await deleteFiles(toDelete.map((f) => f.path));
      setToDelete(null);
      if (result.error) setError(result.error);
    });
  };

  const closeDelete = useCallback(() => setToDelete(null), []);
  const closeError = useCallback(() => setError(null), []);

  const deleteTitle =
    toDelete?.length === 1 ? "¿Borrar este archivo?" : `¿Borrar ${toDelete?.length ?? 0} archivos sin usar?`;
  const deleteDescription =
    toDelete?.length === 1
      ? `"${toDelete[0].name}" se borrará de Supabase. Esta acción no se puede deshacer.`
      : `Se liberarán ${formatBytes((toDelete ?? []).reduce((s, f) => s + f.size, 0))}. Ninguno se usa en tu portfolio. Esta acción no se puede deshacer.`;

  return (
    <section className="rounded-4xl bg-card p-5 sm:p-6">
      {/* Filtros */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-field p-1 text-sm" role="tablist">
            {([
              ["all", "Todos"],
              ["used", "En uso"],
              ["unused", "Sin usar"],
            ] as const).map(([key, label]) => (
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
                    layoutId="files-filter"
                    className="absolute inset-0 rounded-full bg-card shadow-sm"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className={`relative ${filter === key ? "text-ink" : "text-muted"}`}>
                  {label} <span className="tabular-nums text-faint">{counts[key]}</span>
                </span>
              </button>
            ))}
          </div>

          <select
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            aria-label="Carpeta"
            className="h-10 rounded-full border border-line bg-card px-4 text-sm text-ink outline-none focus:border-accent/40"
          >
            <option value="all">Todas las carpetas</option>
            {folders.map((f) => (
              <option key={f} value={f}>
                {folderLabel(f)}
              </option>
            ))}
          </select>
        </div>

        {unused.length > 0 && (
          <button type="button" onClick={() => setToDelete(unused)} className={`${btnDanger} h-10 px-4`}>
            <Trash2 className="size-4" /> Borrar sin usar ({unused.length})
          </button>
        )}
      </div>

      {/* Archivos */}
      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center text-sm text-faint">
          <FolderOpen className="size-7" strokeWidth={1.5} />
          {files.length === 0
            ? "Todavía no has subido archivos desde el panel."
            : filter === "unused"
              ? "No hay archivos sin usar. ¡Todo limpio!"
              : "No hay archivos con este filtro."}
        </div>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          <AnimatePresence initial={false}>
            {visible.map((file) => {
              const used = file.usedIn.length > 0;
              return (
                <motion.li
                  key={file.path}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="flex flex-col rounded-3xl border border-line p-2"
                >
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-field"
                    title="Abrir archivo"
                  >
                    <Preview file={file} />
                    <span
                      className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        used ? "bg-mint text-mint-ink" : "bg-peach text-peach-ink"
                      }`}
                    >
                      {used ? "En uso" : "Sin usar"}
                    </span>
                  </a>

                  <div className="flex flex-1 flex-col px-2 pb-1 pt-3">
                    <p className="truncate text-sm font-medium" title={file.name}>
                      {file.name}
                    </p>
                    <p className="mt-0.5 text-xs text-faint">
                      {folderLabel(file.folder)} · {formatBytes(file.size)}
                      {file.createdAt && ` · ${formatDate(file.createdAt)}`}
                    </p>
                    <p className="mt-1.5 truncate text-xs text-muted" title={file.usedIn.join("\n")}>
                      {used
                        ? file.usedIn[0] + (file.usedIn.length > 1 ? ` y ${file.usedIn.length - 1} más` : "")
                        : "No aparece en ninguna parte del portfolio"}
                    </p>

                    <div className="mt-2 flex items-center gap-0.5 border-t border-line pt-2">
                      <CopyButton url={file.url} />
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={btnIcon}
                        title="Abrir"
                        aria-label="Abrir"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setToDelete([file])}
                        disabled={used || pending}
                        className={`${btnIcon} ml-auto hover:bg-rose hover:text-rose-ink`}
                        title={used ? "Está en uso: quítalo primero de donde se usa" : "Borrar"}
                        aria-label="Borrar"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={deleteTitle}
        description={deleteDescription}
        confirmLabel="Borrar"
        pending={pending}
        pendingLabel="Borrando..."
        onConfirm={confirmDelete}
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
    </section>
  );
}
