"use client";
// Varias imágenes (y opcionalmente videos) en un orden concreto: galerías.
import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import { FieldWrapper } from "./Fields";
import { useFormContext } from "./EntityForm";
import { acceptFor, uploadFile, validateFile } from "@/lib/upload";
import { isVideo, mediaUrl } from "@/lib/media";

export default function MediaListField({
  name,
  label,
  hint,
  folder,
  defaultValue = [],
  allowVideo = false,
  max,
  firstMustBeImage = false,
}: {
  name: string;
  label: string;
  hint?: string;
  folder: string;
  defaultValue?: string[];
  allowVideo?: boolean;
  max?: number;
  firstMustBeImage?: boolean;
}) {
  const uploadKey = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { setUploading } = useFormContext();
  const [items, setItems] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const kind = allowVideo ? "media" : "image";
  const full = max !== undefined && items.length >= max;

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    let files = Array.from(fileList);
    if (max !== undefined) files = files.slice(0, max - items.length);

    for (const file of files) {
      const problem = validateFile(file, kind);
      if (problem) return setError(problem);
    }

    setError(null);
    setBusy(true);
    setUploading(uploadKey, true);
    try {
      for (const file of files) {
        const url = await uploadFile(file, folder);
        setItems((prev) => [...prev, url]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al subir.");
    } finally {
      setBusy(false);
      setUploading(uploadKey, false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const move = (index: number, dir: -1 | 1) =>
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const firstIsVideo = firstMustBeImage && items.length > 0 && isVideo(items[0]);

  return (
    <FieldWrapper name={name} label={label} hint={hint}>
      {items.map((url) => (
        <input key={url} type="hidden" name={name} value={url} />
      ))}
      <input
        ref={inputRef}
        id={name}
        type="file"
        multiple
        accept={acceptFor(kind)}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((url, index) => (
          <div key={url} className="group relative overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
            {isVideo(url) ? (
              <video src={mediaUrl(url)} className="aspect-video w-full object-cover" muted playsInline />
            ) : (
              <img src={mediaUrl(url)} alt={`${label} ${index + 1}`} className="aspect-video w-full object-cover" />
            )}
            <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">
              {index + 1}
              {isVideo(url) && " · video"}
            </span>
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/70 p-1">
              <div className="flex">
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="rounded p-1 text-slate-200 hover:bg-white/10 disabled:opacity-30" aria-label="Mover antes">
                  <ArrowLeft className="size-4" />
                </button>
                <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} className="rounded p-1 text-slate-200 hover:bg-white/10 disabled:opacity-30" aria-label="Mover después">
                  <ArrowRight className="size-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((u) => u !== url))}
                className="rounded p-1 text-slate-200 hover:bg-red-500/30 hover:text-red-300"
                aria-label="Quitar"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        ))}

        {!full && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex aspect-video flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-700 text-xs text-slate-400 transition hover:border-violet-500 hover:text-slate-200"
          >
            {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
            {busy ? "Subiendo..." : "Agregar"}
          </button>
        )}
      </div>

      {firstIsVideo && (
        <p className="mt-2 text-sm text-amber-400">
          La primera posición se muestra grande y debe ser una imagen: mueve el video a otra posición.
        </p>
      )}
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </FieldWrapper>
  );
}
