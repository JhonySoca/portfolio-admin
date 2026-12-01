"use client";
// Lista editable de textos (tecnologías, características, herramientas...).
// Cada elemento es un input con el mismo "name": el servidor los recibe con formData.getAll().
import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { FieldWrapper, inputClass } from "./Fields";

interface Item {
  key: number;
  value: string;
}

export default function ListField({
  name,
  label,
  hint,
  required,
  defaultValue = [],
  placeholder = "Escribe y pulsa Enter",
  long = false,
}: {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  defaultValue?: string[];
  placeholder?: string;
  long?: boolean; // true = textos largos (usa textarea)
}) {
  const nextKey = useRef(defaultValue.length);
  const [items, setItems] = useState<Item[]>(defaultValue.map((value, key) => ({ key, value })));
  const [draft, setDraft] = useState("");

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    setItems((prev) => [...prev, { key: nextKey.current++, value }]);
    setDraft("");
  };

  const update = (key: number, value: string) =>
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, value } : it)));

  const remove = (key: number) => setItems((prev) => prev.filter((it) => it.key !== key));

  const move = (index: number, dir: -1 | 1) =>
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const iconBtn =
    "rounded-md p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <FieldWrapper name={name} label={label} hint={hint} required={required}>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={item.key} className="flex items-start gap-2">
            {long ? (
              <textarea
                name={name}
                value={item.value}
                onChange={(e) => update(item.key, e.target.value)}
                rows={2}
                className={`${inputClass} resize-y`}
              />
            ) : (
              <input
                name={name}
                value={item.value}
                onChange={(e) => update(item.key, e.target.value)}
                className={inputClass}
              />
            )}
            <div className="flex shrink-0 items-center pt-1">
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className={iconBtn} aria-label="Subir">
                <ArrowUp className="size-4" />
              </button>
              <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} className={iconBtn} aria-label="Bajar">
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => remove(item.key)}
                className="rounded-md p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                aria-label="Quitar"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        ))}

        {/* Campo para agregar un elemento nuevo (no tiene "name": no se envía) */}
        <div className="flex gap-2">
          <input
            id={name}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault(); // que Enter no envíe el formulario
                add();
              }
            }}
            placeholder={placeholder}
            className={`${inputClass} border-dashed`}
          />
          <button
            type="button"
            onClick={add}
            className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 px-3 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            <Plus className="size-4" /> Agregar
          </button>
        </div>
      </div>
    </FieldWrapper>
  );
}
