// Dashboard: bloques de distintos tamaños con datos reales de tu portfolio.
import Link from "next/link";
import { ArrowRight, ArrowUpRight, PenLine, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import Reveal from "@/components/motion/Reveal";
import { sections, sectionByHref, PORTFOLIO_VISIT_URL, TONES } from "@/lib/sections";
import { mediaUrl } from "@/lib/media";
import { formatDate, formatToday } from "@/lib/format";
import { btnIcon, btnPrimary, btnSecondary } from "@/lib/ui";
import type { Experience, Profile, Project } from "@/lib/types";

const card = "rounded-4xl border border-line bg-card";

export default async function DashboardPage() {
  const supabase = await createClient();
  const contentSections = sections.filter((s) => s.table);

  // Todo en paralelo: contadores, perfil, últimos proyectos y experiencia
  const [counts, profileRes, latestRes, experienceRes] = await Promise.all([
    Promise.all(
      contentSections.map(async (s) => {
        const { count } = await supabase.from(s.table!).select("*", { count: "exact", head: true });
        return count ?? 0;
      })
    ),
    supabase.from("profile").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("projects")
      .select("id, title, cover_image, technologies, created_at")
      .order("created_at", { ascending: false })
      .limit(3),
    supabase.from("experiences").select("*").order("sort_order").order("id"),
  ]);

  const profile = profileRes.data as Profile | null;
  const latest = (latestRes.data ?? []) as Pick<Project, "id" | "title" | "cover_image" | "technologies" | "created_at">[];
  const experiences = (experienceRes.data ?? []) as Experience[];
  const currentJob = experiences.find((e) => !e.end_date) ?? experiences.at(-1);

  const countOf = (href: string) => counts[contentSections.findIndex((s) => s.href === href)] ?? 0;
  const firstName = profile?.full_name?.split(" ")[0];

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* ── Bienvenida ── */}
      <Reveal as="section" index={0} className="relative overflow-hidden rounded-4xl bg-lavender p-7 sm:p-9 lg:col-span-8">
        <div className="relative z-10 max-w-md">
          <p className="text-sm capitalize text-lavender-ink/80">{formatToday()}</p>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[42px]">
            Hola{firstName ? `, ${firstName}` : ""}.
            <br />
            <span className="text-lavender-ink">Tu portfolio, al día.</span>
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink/70">
            Tienes {countOf("/projects")} proyectos, {countOf("/infrastructure")} casos de infraestructura y{" "}
            {countOf("/certificates")} certificados publicados.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/projects/new" className={btnPrimary}>
              <Plus className="size-4" /> Nuevo proyecto
            </Link>
            <a href={PORTFOLIO_VISIT_URL} target="_blank" rel="noopener noreferrer" className={`${btnSecondary} border-transparent`}>
              Ver portfolio <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>

        {/* Abanico con las portadas de tus últimos proyectos */}
        {latest.length > 0 && (
          <div className="pointer-events-none absolute -bottom-6 right-6 hidden h-56 w-72 md:block" aria-hidden>
            {latest
              .slice(0, 3)
              .reverse()
              .map((p, i, arr) => (
                <img
                  key={p.id}
                  src={mediaUrl(p.cover_image)}
                  alt=""
                  className="absolute bottom-0 h-40 w-60 rounded-3xl border-4 border-white object-cover shadow-[0_18px_40px_-18px_rgba(40,30,120,0.45)]"
                  style={{
                    right: `${(arr.length - 1 - i) * 26}px`,
                    transform: `rotate(${(i - (arr.length - 1)) * 7 + 4}deg)`,
                    bottom: `${i * 10}px`,
                  }}
                />
              ))}
          </div>
        )}
      </Reveal>

      {/* ── Perfil ── */}
      <Reveal as="section" index={1} className={`${card} flex flex-col p-6 lg:col-span-4`}>
        <div className="flex items-start justify-between">
          {profile?.profile_photo ? (
            <img src={mediaUrl(profile.profile_photo)} alt="" className="size-16 rounded-full object-cover" />
          ) : (
            <span className="size-16 rounded-full bg-sand" />
          )}
          <Link href="/profile" className={btnIcon} title="Editar perfil" aria-label="Editar perfil">
            <PenLine className="size-4" />
          </Link>
        </div>
        <h2 className="mt-4 text-xl font-semibold tracking-tight">{profile?.full_name ?? "Tu nombre"}</h2>
        <p className="mt-0.5 text-sm text-muted">{profile?.headline}</p>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-5">
          <div>
            <p className="text-[34px] font-semibold leading-none tracking-tight tabular-nums">{profile?.years_experience ?? 0}</p>
            <p className="mt-1.5 text-xs text-muted">años de experiencia</p>
          </div>
          <div className="flex gap-1.5">
            {profile?.github_url && (
              <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-field px-3 py-1.5 text-xs font-medium hover:bg-line">
                GitHub ↗
              </a>
            )}
            {profile?.linkedin_url && (
              <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-field px-3 py-1.5 text-xs font-medium hover:bg-line">
                LinkedIn ↗
              </a>
            )}
          </div>
        </div>
      </Reveal>

      {/* ── Contenido publicado ── */}
      <Reveal as="section" index={2} className={`${card} p-6 sm:p-7 lg:col-span-8`}>
        <div className="flex items-baseline justify-between">
          <h2 className="text-[17px] font-semibold tracking-tight">Contenido publicado</h2>
          <p className="text-sm text-faint">en tu portfolio</p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-y-6 sm:grid-cols-5 sm:divide-x sm:divide-line">
          {contentSections.map((s) => {
            const Icon = s.icon;
            const t = TONES[s.tone];
            return (
              <Link key={s.href} href={s.href} className="group px-0 sm:px-5 sm:first:pl-0">
                <span className={`flex size-9 items-center justify-center rounded-xl ${t.bg} ${t.ink}`}>
                  <Icon className="size-[18px]" />
                </span>
                <p className="mt-4 text-[34px] font-semibold leading-none tracking-tight tabular-nums">{countOf(s.href)}</p>
                <p className="mt-1.5 flex items-center gap-1 text-sm text-muted group-hover:text-ink">
                  {s.label}
                  <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                </p>
              </Link>
            );
          })}
        </div>
      </Reveal>

      {/* ── Trabajo actual ── */}
      <Reveal as="section" index={3} className="flex flex-col rounded-4xl bg-ink p-6 text-white sm:p-7 lg:col-span-4">
        <p className="text-sm text-white/50">{currentJob && !currentJob.end_date ? "Trabajo actual" : "Última experiencia"}</p>
        {currentJob ? (
          <>
            <h2 className="mt-3 text-xl font-semibold tracking-tight">{currentJob.position}</h2>
            <p className="mt-0.5 text-white/70">{currentJob.company}</p>
            <p className="mt-4 inline-flex w-fit rounded-full bg-white/10 px-3 py-1 text-xs tabular-nums text-white/80">
              {currentJob.start_date} – {currentJob.end_date ?? "Present"}
            </p>
          </>
        ) : (
          <p className="mt-3 text-white/70">Aún no registras experiencia.</p>
        )}
        <Link href="/experience" className="mt-auto flex items-center gap-1.5 pt-6 text-sm font-medium text-white/80 hover:text-white">
          Ver experiencia <ArrowRight className="size-4" />
        </Link>
      </Reveal>

      {/* ── Últimos proyectos ── */}
      <Reveal as="section" index={4} className={`${card} p-6 sm:p-7 lg:col-span-12`}>
        <div className="flex items-baseline justify-between">
          <h2 className="text-[17px] font-semibold tracking-tight">Agregados recientemente</h2>
          <Link href="/projects" className="flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
            Ver todos <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {latest.length === 0 ? (
          <p className="mt-6 text-sm text-muted">Todavía no hay proyectos.</p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {latest.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="group">
                <div className={`aspect-[16/10] overflow-hidden rounded-3xl ${TONES[sectionByHref("/projects").tone].bg}`}>
                  {p.cover_image && (
                    <img src={mediaUrl(p.cover_image)} alt="" className="size-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                  )}
                </div>
                <p className="mt-3 font-medium">{p.title}</p>
                <p className="mt-0.5 text-sm text-faint">
                  {formatDate(p.created_at)}
                  {p.technologies.length > 0 && ` · ${p.technologies.slice(0, 2).join(", ")}`}
                </p>
              </Link>
            ))}
          </div>
        )}
      </Reveal>
    </div>
  );
}
