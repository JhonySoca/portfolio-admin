// Lista de elementos de una sección (Server Component).
// Tres formas de mostrarlos:
//  · "cards": tarjetas con imagen grande (proyectos, infraestructura, certificados)
//  · "tiles": cuadros pequeños para logos (tech stack)
//  · "rows":  filas sin imagen (experiencia)
import Link from "next/link";
import { ImageOff, Plus } from "lucide-react";
import RowActions from "./RowActions";
import Reveal from "@/components/motion/Reveal";
import { mediaUrl } from "@/lib/media";
import { TONES, type Tone } from "@/lib/sections";
import { btnPrimary } from "@/lib/ui";
import type { ContentTable } from "@/lib/types";
import type { LucideIcon } from "lucide-react";

export interface ListItem {
  id: number;
  title: string;
  subtitle?: string | null;
  image?: string | null;
  tags?: string[];
  badge?: string | null; // etiqueta pequeña sobre la imagen (ej: categoría)
}

export default function ItemList({
  table,
  items,
  basePath,
  emptyText,
  tone,
  icon: Icon,
  layout = "cards",
  imageFit = "cover",
}: {
  table: ContentTable;
  items: ListItem[];
  basePath: string;
  emptyText: string;
  tone: Tone;
  icon: LucideIcon;
  layout?: "cards" | "tiles" | "rows";
  imageFit?: "cover" | "contain";
}) {
  const t = TONES[tone];

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-4xl border border-dashed border-line bg-card/60 px-6 py-20 text-center">
        <span className={`flex size-14 items-center justify-center rounded-2xl ${t.bg} ${t.ink}`}>
          <Icon className="size-6" />
        </span>
        <p className="mt-4 text-muted">{emptyText}</p>
        <Link href={`${basePath}/new`} className={`${btnPrimary} mt-5`}>
          <Plus className="size-4" /> Agregar el primero
        </Link>
      </div>
    );
  }

  const actions = (item: ListItem, index: number) => (
    <RowActions
      table={table}
      id={item.id}
      title={item.title}
      editHref={`${basePath}/${item.id}`}
      isFirst={index === 0}
      isLast={index === items.length - 1}
    />
  );

  // ── Filas (experiencia) ──
  if (layout === "rows") {
    return (
      <ul className="space-y-3">
        {items.map((item, index) => (
          <Reveal as="li" index={index} key={item.id} className="flex items-center gap-4 rounded-3xl border border-line bg-card p-4 pr-3 transition-colors hover:border-ink/15">
            <span className={`hidden size-12 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold sm:flex ${t.bg} ${t.ink}`}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <Link href={`${basePath}/${item.id}`} className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.title}</p>
              {item.subtitle && <p className="mt-0.5 truncate text-sm text-muted">{item.subtitle}</p>}
            </Link>
            {actions(item, index)}
          </Reveal>
        ))}
      </ul>
    );
  }

  // ── Cuadros pequeños (logos) ──
  if (layout === "tiles") {
    return (
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
        {items.map((item, index) => (
          <Reveal as="li" index={index} key={item.id} className="group rounded-3xl border border-line bg-card p-2.5 transition-colors hover:border-ink/15">
            <Link href={`${basePath}/${item.id}`} className={`flex aspect-square items-center justify-center rounded-2xl ${t.bg}`}>
              {item.image ? (
                <img src={mediaUrl(item.image)} alt="" className="size-14 object-contain transition group-hover:scale-105" />
              ) : (
                <ImageOff className={`size-6 ${t.ink}`} />
              )}
            </Link>
            <p className="mt-2.5 truncate px-1 text-sm font-medium">{item.title}</p>
            <div className="mt-1 flex justify-center">{actions(item, index)}</div>
          </Reveal>
        ))}
      </ul>
    );
  }

  // ── Tarjetas con imagen ──
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item, index) => (
        <Reveal as="li" index={index} key={item.id} className="group flex flex-col rounded-4xl border border-line bg-card p-2.5 transition-[border-color,box-shadow] hover:border-ink/15 hover:shadow-[0_12px_32px_-16px_rgba(13,13,16,0.18)]">
          <Link href={`${basePath}/${item.id}`} className={`relative block aspect-[16/10] overflow-hidden rounded-[22px] ${t.bg}`}>
            {item.image ? (
              <img
                src={mediaUrl(item.image)}
                alt=""
                className={`size-full transition duration-500 group-hover:scale-[1.03] ${
                  imageFit === "contain" ? "object-contain p-4" : "object-cover"
                }`}
              />
            ) : (
              <span className={`flex size-full items-center justify-center ${t.ink}`}>
                <ImageOff className="size-7" />
              </span>
            )}
            {item.badge && (
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-ink backdrop-blur">
                {item.badge}
              </span>
            )}
          </Link>

          <div className="flex flex-1 flex-col px-2 pb-1 pt-3.5">
            <Link href={`${basePath}/${item.id}`} className="font-medium leading-snug hover:underline hover:decoration-line hover:underline-offset-4">
              {item.title}
            </Link>
            {item.subtitle && <p className="mt-1 line-clamp-1 text-sm text-muted">{item.subtitle}</p>}
            {item.tags && item.tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1">
                {item.tags.slice(0, 4).map((tag) => (
                  <span key={tag} className="rounded-full bg-field px-2 py-0.5 text-xs text-muted">
                    {tag}
                  </span>
                ))}
                {item.tags.length > 4 && <span className="px-1 py-0.5 text-xs text-faint">+{item.tags.length - 4}</span>}
              </div>
            )}
            <div className="mt-auto flex items-center justify-between pt-3">
              <span className="text-xs tabular-nums text-faint">#{index + 1}</span>
              {actions(item, index)}
            </div>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}
