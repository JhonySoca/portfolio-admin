import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/motion/Reveal";
import { createClient } from "@/lib/supabase/server";
import { formatBytes } from "@/lib/format";
import { getStoredFiles, STORAGE_LIMIT_BYTES, type StoredFile } from "@/lib/storage-files";
import FilesBrowser from "./FilesBrowser";

export const metadata: Metadata = { title: "Archivos" };

export default async function FilesPage() {
  const supabase = await createClient();

  let files: StoredFile[] = [];
  let error: string | null = null;
  try {
    files = await getStoredFiles(supabase);
  } catch (e) {
    error = e instanceof Error ? e.message : "Error desconocido";
  }

  const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
  const unused = files.filter((f) => f.usedIn.length === 0);
  const unusedBytes = unused.reduce((sum, f) => sum + f.size, 0);
  const percent = Math.min(100, (totalBytes / STORAGE_LIMIT_BYTES) * 100);

  return (
    <>
      <PageHeader
        eyebrow="Herramientas"
        title="Archivos"
        description="Todo lo que subiste a Supabase Storage: qué se usa, qué sobra y cuánto espacio ocupa."
      />

      {error ? (
        <Reveal className="rounded-4xl bg-card p-6">
          <p className="font-semibold">No se pudieron cargar los archivos</p>
          <p className="mt-1.5 text-sm text-muted">{error}</p>
        </Reveal>
      ) : (
        <>
          {/* Resumen de espacio */}
          <Reveal className="mb-4 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <div className="rounded-4xl bg-card p-6">
              <p className="text-sm text-muted">Espacio usado</p>
              <p className="mt-2 text-[28px] font-semibold leading-none tracking-tight">
                {formatBytes(totalBytes)} <span className="text-base font-normal text-faint">de 1 GB</span>
              </p>
              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-field">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.max(percent, totalBytes > 0 ? 1 : 0)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-faint">
                {percent.toLocaleString("es-PE", { maximumFractionDigits: 1 })}% del plan gratis de Supabase
              </p>
            </div>
            <div className="rounded-4xl bg-mint p-6 text-mint-ink">
              <p className="text-sm">En uso</p>
              <p className="mt-2 text-[28px] font-semibold leading-none tabular-nums">{files.length - unused.length}</p>
              <p className="mt-2 text-xs opacity-75">archivos en tu portfolio</p>
            </div>
            <div className="rounded-4xl bg-peach p-6 text-peach-ink">
              <p className="text-sm">Sin usar</p>
              <p className="mt-2 text-[28px] font-semibold leading-none tabular-nums">{unused.length}</p>
              <p className="mt-2 text-xs opacity-75">
                {unused.length ? `${formatBytes(unusedBytes)} que puedes liberar` : "Nada que limpiar"}
              </p>
            </div>
          </Reveal>

          <Reveal index={1}>
            <FilesBrowser files={files} />
          </Reveal>

          <p className="mt-6 text-xs text-faint">
            Las imágenes antiguas que viven en la carpeta public/ del portfolio no ocupan espacio en Supabase y no aparecen aquí.
          </p>
        </>
      )}
    </>
  );
}
