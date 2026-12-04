import type { Metadata } from "next";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/motion/Reveal";
import { createClient } from "@/lib/supabase/server";
import type { RankItem, ViewStats } from "@/lib/types";
import DailyChart from "./DailyChart";
import RangeTabs from "./RangeTabs";
import { RANGES } from "./ranges";

export const metadata: Metadata = { title: "Estadísticas" };

const DEVICE_NAMES: Record<string, string> = { desktop: "Computadora", mobile: "Celular", tablet: "Tablet" };

/** "PE" → "🇵🇪 Perú" */
function countryName(code: string): string {
  const flag = String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)));
  let name = code;
  try {
    name = new Intl.DisplayNames(["es"], { type: "region" }).of(code) ?? code;
  } catch {}
  return `${flag} ${name}`;
}

/** Cambio respecto al periodo anterior: "+25 %" con flecha (nunca solo color) */
function Delta({ now, before }: { now: number; before: number }) {
  if (before === 0) {
    return <span className="text-xs text-faint">{now > 0 ? "Sin datos del periodo anterior" : "—"}</span>;
  }
  const pct = Math.round(((now - before) / before) * 100);
  const Icon = pct > 0 ? ArrowUpRight : pct < 0 ? ArrowDownRight : Minus;
  const tone = pct > 0 ? "text-mint-ink" : pct < 0 ? "text-rose-ink" : "text-muted";
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${tone}`}>
      <Icon className="size-3.5" />
      {pct > 0 ? "+" : ""}
      {pct} % <span className="font-normal text-faint">&nbsp;vs. periodo anterior</span>
    </span>
  );
}

function StatTile({ label, value, delta }: { label: string; value: string; delta?: React.ReactNode }) {
  return (
    <div className="rounded-4xl bg-card p-6">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-[34px] font-semibold leading-none tracking-tight tabular-nums">{value}</p>
      <div className="mt-3 min-h-4">{delta}</div>
    </div>
  );
}

/** Lista con barra horizontal: la barra muestra la proporción, el número va al final */
function RankList({
  title,
  unit,
  items,
  empty,
}: {
  title: string;
  unit: string;
  items: RankItem[];
  empty: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.views));
  return (
    <div className="rounded-4xl bg-card p-6">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold tracking-tight">{title}</h2>
        <span className="text-xs text-faint">{unit}</span>
      </div>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-faint">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3.5">
          {items.map((item) => (
            <li key={item.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate text-ink" title={item.label}>
                  {item.label}
                </span>
                <span className="shrink-0 tabular-nums text-muted">{item.views.toLocaleString("es-PE")}</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-field">
                <div className="h-full rounded-full bg-accent" style={{ width: `${(item.views / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range } = await searchParams;
  const days = RANGES.find((r) => String(r) === range) ?? 30;

  const supabase = await createClient();
  const [statsRes, projectsRes, infraRes] = await Promise.all([
    supabase.rpc("page_view_stats", { days }),
    supabase.from("projects").select("id, title"),
    supabase.from("infrastructure").select("id, title"),
  ]);

  const header = (
    <PageHeader
      eyebrow="Herramientas"
      title="Estadísticas"
      description="Quién visita tu portfolio, qué mira y desde dónde llega. Sin cookies ni datos personales."
      actions={<RangeTabs current={days} />}
    />
  );

  if (statsRes.error || !statsRes.data) {
    return (
      <>
        {header}
        <Reveal className="rounded-4xl bg-card p-6">
          <p className="font-semibold">Falta un paso en Supabase</p>
          <p className="mt-1.5 max-w-xl text-sm text-muted">
            No se encontraron las tablas de estadísticas. Ejecuta el archivo{" "}
            <code className="rounded bg-field px-1.5 py-0.5 text-ink">supabase/page-views.sql</code> en el SQL Editor de
            Supabase y recarga esta página.
          </p>
          <p className="mt-3 text-xs text-faint">Detalle: {statsRes.error?.message}</p>
        </Reveal>
      </>
    );
  }

  const stats = statsRes.data as ViewStats;

  // Nombres legibles para las páginas: "/proyectos/3" → "Proyecto: Mi web"
  const projectTitle = new Map((projectsRes.data ?? []).map((p) => [String(p.id), p.title as string]));
  const infraTitle = new Map((infraRes.data ?? []).map((i) => [String(i.id), i.title as string]));
  const pageName = (path: string) => {
    if (path === "/") return "Intro";
    if (path === "/PaginaInicio") return "Página principal";
    const [, section, id] = path.split("/");
    if (section === "proyectos") return `Proyecto: ${projectTitle.get(id) ?? `#${id}`}`;
    if (section === "infrastructure") return `Infraestructura: ${infraTitle.get(id) ?? `#${id}`}`;
    return path;
  };

  const perVisitor = stats.visitors ? (stats.views / stats.visitors).toLocaleString("es-PE", { maximumFractionDigits: 1 }) : "0";

  return (
    <>
      {header}

      {stats.views === 0 && stats.prev_views === 0 && (
        <Reveal className="mb-4 rounded-4xl bg-lavender px-6 py-4 text-sm text-lavender-ink">
          Todavía no hay visitas registradas. Se empiezan a contar desde que se activó esta función; vuelve en unos días.
          Tus propias visitas no cuentan si abres el portfolio con el botón &quot;Ver portfolio&quot; del panel.
        </Reveal>
      )}

      <Reveal className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Visitas" value={stats.views.toLocaleString("es-PE")} delta={<Delta now={stats.views} before={stats.prev_views} />} />
        <StatTile
          label="Visitantes únicos"
          value={stats.visitors.toLocaleString("es-PE")}
          delta={<Delta now={stats.visitors} before={stats.prev_visitors} />}
        />
        <StatTile label="Páginas por visitante" value={perVisitor} delta={<span className="text-xs text-faint">promedio del periodo</span>} />
      </Reveal>

      <Reveal index={1} className="mt-4 rounded-4xl bg-card p-6">
        <h2 className="font-semibold tracking-tight">Visitas por día</h2>
        <p className="mb-6 text-sm text-muted">Últimos {days} días · pasa el puntero sobre una columna para ver el detalle</p>
        <DailyChart data={stats.daily} />
      </Reveal>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Reveal index={2}>
          <RankList
            title="Páginas más vistas"
            unit="visitas"
            items={stats.pages.map((p) => ({ ...p, label: pageName(p.label) }))}
            empty="Sin visitas en este periodo."
          />
        </Reveal>
        <Reveal index={3}>
          <RankList
            title="De dónde llegan"
            unit="visitas"
            items={stats.referrers}
            empty="Nadie llegó desde otra web todavía (LinkedIn, GitHub, Google...)."
          />
        </Reveal>
        <Reveal index={4}>
          <RankList
            title="Países"
            unit="visitantes"
            items={stats.countries.map((c) => ({ ...c, label: countryName(c.label) }))}
            empty="Sin datos de país en este periodo."
          />
        </Reveal>
        <Reveal index={5}>
          <RankList
            title="Dispositivos"
            unit="visitantes"
            items={stats.devices.map((d) => ({ ...d, label: DEVICE_NAMES[d.label] ?? d.label }))}
            empty="Sin datos en este periodo."
          />
        </Reveal>
      </div>
    </>
  );
}
