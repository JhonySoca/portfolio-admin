"use client";
// Un solo archivo (portada, logo, foto de perfil, CV...).
// Se sube al elegirlo y su URL se guarda en un input oculto que viaja con el formulario.
import { useId, useRef, useState } from "react";
import { FileText, ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { FieldWrapper } from "./Fields";
import { useFormContext } from "./EntityForm";
import { acceptFor, uploadFile, validateFile, type FileKind } from "@/lib/upload";
import { isPdf, mediaUrl } from "@/lib/media";

export default function FileField({
  name,
  label,
  hint,
  required,
  folder,
  kind = "image",
  defaultValue,
  previewClass = "h-40 w-full max-w-xs object-cover",
}: {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  folder: string;
  kind?: Exclude<FileKind, "media">;
  defaultValue?: string | null;
  previewClass?: string;
}) {
  const uploadKey = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { setUploading } = useFormContext();
  const [value, setValue] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const problem = validateFile(file, kind);
    if (problem) return setError(problem);

    setError(null);
    setBusy(true);
    setUploading(uploadKey, true);
    try {
      setValue(await uploadFile(file, folder));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al subir el archivo.");
    } finally {
      setBusy(false);
      setUploading(uploadKey, false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const button =
    "inline-flex h-9 items-center gap-2 rounded-full bg-field px-4 text-sm font-medium text-ink transition hover:bg-line disabled:opacity-50";

  return (
    <FieldWrapper name={name} label={label} hint={hint} required={required}>
      <input type="hidden" name={name} value={value} />
      <input
        ref={inputRef}
        id={name}
        type="file"
        accept={acceptFor(kind)}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {value ? (
        <div className="space-y-3">
          {kind === "pdf" || isPdf(value) ? (
            <a
              href={mediaUrl(value)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex max-w-md items-center gap-3 rounded-2xl bg-field p-3 pr-4 text-sm text-ink transition hover:bg-line"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-peach text-peach-ink"><FileText className="size-5" /></span>
              <span className="truncate">{decodeURIComponent(value.split("/").pop() ?? "")}</span>
            </a>
          ) : (
            <img
              src={mediaUrl(value)}
              alt={label}
              className={`rounded-2xl bg-field ${previewClass}`}
            />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className={button}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
              {busy ? "Subiendo..." : "Reemplazar"}
            </button>
            {!required && (
              <button
                type="button"
                onClick={() => setValue("")}
                disabled={busy}
                className="inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium text-muted transition hover:bg-rose hover:text-rose-ink"
              >
                <Trash2 className="size-4" /> Quitar
              </button>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full max-w-md flex-col items-center gap-2.5 rounded-3xl border-2 border-dashed border-line bg-field/60 px-4 py-9 text-sm text-muted transition hover:border-accent/50 hover:bg-lavender/40 hover:text-ink"
        >
          {busy ? <Loader2 className="size-6 animate-spin" /> : kind === "pdf" ? <FileText className="size-6" /> : <ImagePlus className="size-6" />}
          {busy ? "Subiendo..." : kind === "pdf" ? "Elegir PDF" : "Elegir imagen"}
        </button>
      )}

      {error && <p className="mt-2 text-sm text-rose-ink">{error}</p>}
    </FieldWrapper>
  );
}
