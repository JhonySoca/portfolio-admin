"use client";
// Gráfico de columnas: visitas por día.
// · Una sola serie (un solo color): el título dice qué es, sin leyenda.
// · Columnas de máx. 24px con el extremo redondeado y separación de 2px.
// · Al pasar el puntero: fecha, visitas y visitantes. Tabla oculta para lectores de pantalla.
import { useState } from "react";

interface Day {
  day: string; // "2026-12-03"
  views: number;
  visitors: number;
}

const fmtDay = (day: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-PE", { ...opts, timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`)).replace(".", "");

/** Máximo "redondo" del eje: 0 → 4, 7 → 8, 23 → 30, 140 → 150 */
function niceMax(value: number): number {
  if (value <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    const candidate = step * pow;
    if (candidate >= value && candidate % 2 === 0) return candidate;
  }
  return 10 * pow;
}

export default function DailyChart({ data }: { data: Day[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...data.map((d) => d.views)));
  const ticks = [max, max / 2, 0];
  const labelIdx = new Set([0, Math.floor((data.length - 1) / 2), data.length - 1]);
  const h = hover !== null ? data[hover] : null;

  return (
    <div>
      {/* Cuadrícula: [eje Y | columnas] arriba y [vacío | fechas] abajo, siempre alineados */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        {/* Eje Y */}
        <div className="flex h-56 flex-col justify-between pb-px text-right text-xs tabular-nums text-faint">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 leading-none last:translate-y-1/2">
              {t.toLocaleString("es-PE")}
            </span>
          ))}
        </div>

        {/* Área del gráfico */}
        <div className="relative h-56 flex-1" onMouseLeave={() => setHover(null)}>
          {/* Líneas guía: finas y suaves */}
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute inset-x-0 h-px bg-line"
              style={{ bottom: `${(t / max) * 100}%` }}
            />
          ))}

          <div className="absolute inset-0 flex items-end gap-0.5">
            {data.map((d, i) => (
              // La zona de hover es toda la columna (más grande que la barra)
              <div
                key={d.day}
                className="relative flex h-full flex-1 items-end justify-center"
                onMouseEnter={() => setHover(i)}
              >
                <div
                  className={`w-full max-w-6 rounded-t-[4px] transition-colors ${
                    hover === null || hover === i ? "bg-accent" : "bg-accent/35"
                  }`}
                  style={{ height: d.views ? `${(d.views / max) * 100}%` : 0 }}
                />
              </div>
            ))}
          </div>

          {/* Ventanita con el detalle */}
          {h && hover !== null && (
            <div
              className="pointer-events-none absolute top-0 z-10 w-max -translate-x-1/2 rounded-2xl bg-ink px-3 py-2 text-xs text-white shadow-lg"
              style={{
                left: `clamp(70px, ${((hover + 0.5) / data.length) * 100}%, calc(100% - 70px))`,
              }}
            >
              <p className="text-white/60">{fmtDay(h.day, { weekday: "short", day: "numeric", month: "short" })}</p>
              <p className="mt-0.5 font-medium">
                {h.views} {h.views === 1 ? "visita" : "visitas"} · {h.visitors}{" "}
                {h.visitors === 1 ? "visitante" : "visitantes"}
              </p>
            </div>
          )}
        </div>

        {/* Eje X: solo inicio, medio y fin para no saturar */}
        <div />
        <div className="mt-2 flex h-4 gap-0.5 text-xs text-faint">
        {data.map((d, i) => (
          <span key={d.day} className="relative flex-1">
            {labelIdx.has(i) && (
              <span
                className={`absolute whitespace-nowrap ${
                  i === 0 ? "left-0" : i === data.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2"
                }`}
              >
                {fmtDay(d.day, { day: "numeric", month: "short" })}
              </span>
            )}
          </span>
        ))}
        </div>
      </div>

      {/* Versión en tabla para lectores de pantalla */}
      <table className="sr-only">
        <caption>Visitas por día</caption>
        <thead>
          <tr>
            <th>Día</th>
            <th>Visitas</th>
            <th>Visitantes</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.day}>
              <td>{d.day}</td>
              <td>{d.views}</td>
              <td>{d.visitors}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
