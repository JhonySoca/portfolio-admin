import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { sections, PORTFOLIO_URL } from "@/lib/sections";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Contamos las filas de cada tabla en paralelo.
  // "head: true" = no trae los datos, solo el número (más rápido).
  const counts = await Promise.all(
    sections.map(async (section) => {
      if (!section.table) return null;
      const { count } = await supabase
        .from(section.table)
        .select("*", { count: "exact", head: true });
      return count ?? 0;
    })
  );

  const { data: profile } = await supabase
    .from("profile")
    .select("full_name")
    .eq("id", 1)
    .maybeSingle();

  const firstName = profile?.full_name?.split(" ")[0] ?? "";

  return (
    <>
      <PageHeader
        title={`Hola${firstName ? `, ${firstName}` : ""} 👋`}
        description="Desde aquí controlas todo el contenido de tu portfolio."
        actions={
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            Ver portfolio <ExternalLink className="size-4" />
          </a>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section, i) => {
          const Icon = section.icon;
          const count = counts[i];
          return (
            <Link
              key={section.href}
              href={section.href}
              className="group rounded-xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-violet-500/50 hover:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <div className="flex size-10 items-center justify-center rounded-lg bg-violet-600/15 text-violet-400">
                  <Icon className="size-5" />
                </div>
                {count !== null && (
                  <span className="text-3xl font-bold text-white">{count}</span>
                )}
              </div>
              <h2 className="mt-4 font-semibold text-white">{section.label}</h2>
              <p className="mt-0.5 text-sm text-slate-400">{section.description}</p>
              <span className="mt-4 flex items-center gap-1 text-sm font-medium text-violet-400 opacity-0 transition group-hover:opacity-100">
                Administrar <ArrowRight className="size-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
