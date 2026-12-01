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
    "flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800";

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
              className="flex max-w-md items-center gap-3 rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-200 hover:border-violet-500"
            >
              <FileText className="size-6 shrink-0 text-violet-400" />
              <span className="truncate">{decodeURIComponent(value.split("/").pop() ?? "")}</span>
            </a>
          ) : (
            <img
              src={mediaUrl(value)}
              alt={label}
              className={`rounded-lg border border-slate-700 bg-slate-950 ${previewClass}`}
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
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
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
          className="flex w-full max-w-md flex-col items-center gap-2 rounded-lg border-2 border-dashed border-slate-700 px-4 py-8 text-sm text-slate-400 transition hover:border-violet-500 hover:text-slate-200"
        >
          {busy ? <Loader2 className="size-6 animate-spin" /> : kind === "pdf" ? <FileText className="size-6" /> : <ImagePlus className="size-6" />}
          {busy ? "Subiendo..." : kind === "pdf" ? "Elegir PDF" : "Elegir imagen"}
        </button>
      )}

      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </FieldWrapper>
  );
}
