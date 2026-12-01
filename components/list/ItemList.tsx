// Lista genérica de elementos (Server Component).
import Link from "next/link";
import { ImageOff, Plus } from "lucide-react";
import RowActions from "./RowActions";
import { mediaUrl } from "@/lib/media";
import type { ContentTable } from "@/lib/types";

export interface ListItem {
  id: number;
  title: string;
  subtitle?: string | null;
  image?: string | null;
  tags?: string[];
}

export default function ItemList({
  table,
  items,
  basePath,
  emptyText,
  imageFit = "cover",
}: {
  table: ContentTable;
  items: ListItem[];
  basePath: string; // ej: "/projects" → editar en "/projects/3"
  emptyText: string;
  imageFit?: "cover" | "contain";
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-700 px-6 py-16 text-center">
        <p className="text-slate-400">{emptyText}</p>
        <Link
          href={`${basePath}/new`}
          className="mt-4 flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
        >
          <Plus className="size-4" /> Agregar el primero
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50">
      {items.map((item, index) => (
        <li key={item.id} className="flex items-center gap-4 px-4 py-3 transition hover:bg-slate-900">
          {item.image !== undefined && (
            <Link href={`${basePath}/${item.id}`} className="shrink-0">
              {item.image ? (
                <img
                  src={mediaUrl(item.image)}
                  alt=""
                  className={`h-12 w-16 rounded-md border border-slate-800 bg-slate-950 ${
                    imageFit === "contain" ? "object-contain p-1" : "object-cover"
                  }`}
                />
              ) : (
                <div className="flex h-12 w-16 items-center justify-center rounded-md border border-slate-800 bg-slate-950 text-slate-600">
                  <ImageOff className="size-4" />
                </div>
              )}
            </Link>
          )}

          <Link href={`${basePath}/${item.id}`} className="min-w-0 flex-1">
            <p className="truncate font-medium text-slate-100">{item.title}</p>
            {item.subtitle && <p className="truncate text-sm text-slate-400">{item.subtitle}</p>}
            {item.tags && item.tags.length > 0 && (
              <div className="mt-1 hidden flex-wrap gap-1 sm:flex">
                {item.tags.slice(0, 5).map((tag) => (
                  <span key={tag} className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-slate-300">
                    {tag}
                  </span>
                ))}
                {item.tags.length > 5 && <span className="text-xs text-slate-500">+{item.tags.length - 5}</span>}
              </div>
            )}
          </Link>

          <RowActions
            table={table}
            id={item.id}
            title={item.title}
            editHref={`${basePath}/${item.id}`}
            isFirst={index === 0}
            isLast={index === items.length - 1}
          />
        </li>
      ))}
    </ul>
  );
}
