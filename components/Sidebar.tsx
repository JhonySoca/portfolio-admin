"use client";
// Barra lateral negra flotante.
// · Escritorio: solo iconos; al pasar el puntero (o navegar con Tab) se expande
//   y muestra los nombres. Se superpone al contenido, no lo empuja.
// · Móvil: barra superior + menú que se desliza desde la izquierda.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { ArrowUpRight, LogOut, Menu, X } from "lucide-react";
import { motion } from "motion/react";
import { dashboard, sections, tools, PORTFOLIO_VISIT_URL, type Section } from "@/lib/sections";
import { logout } from "@/app/login/actions";
import ConfirmDialog from "@/components/ConfirmDialog";

const ALL: Section[] = [dashboard, ...sections, ...tools];
// Posiciones con línea separadora: después del Dashboard y antes de las herramientas
const DIVIDERS = new Set([1, 1 + sections.length]);

function Brand({ expanded = false }: { expanded?: boolean }) {
  return (
    <div className="flex h-11 items-center gap-3 px-[7px]">
      <span className="flex size-[34px] shrink-0 items-center justify-center rounded-xl bg-white text-[13px] font-bold tracking-tight text-ink">
        JS
      </span>
      <span
        className={`whitespace-nowrap text-sm font-semibold text-white transition-opacity duration-200 ${
          expanded ? "opacity-100" : "opacity-0 group-hover/rail:opacity-100 group-focus-within/rail:opacity-100"
        }`}
      >
        JSD Admin
      </span>
    </div>
  );
}

export default function Sidebar({ email, badges = {} }: { email: string; badges?: Record<string, number> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, startLogout] = useTransition();
  const closeLogout = useCallback(() => setConfirmLogout(false), []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const initial = email.charAt(0).toUpperCase() || "A";

  // Contenido de la barra; "expanded" = mostrar etiquetas siempre (menú móvil)
  const nav = (expanded: boolean) => {
    const label = `whitespace-nowrap text-sm transition-opacity duration-200 ${
      expanded ? "opacity-100" : "opacity-0 group-hover/rail:opacity-100 group-focus-within/rail:opacity-100"
    }`;
    const item = "flex h-11 items-center gap-3.5 rounded-2xl px-3.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/40";

    return (
      <>
        <Brand expanded={expanded} />

        <nav className="mt-6 flex flex-1 flex-col gap-1.5" aria-label="Secciones del panel">
          {ALL.map((section, i) => {
            const Icon = section.icon;
            const active = isActive(section.href);
            return (
              <div key={section.href}>
                {DIVIDERS.has(i) && <div className="mx-3 my-2.5 h-px bg-white/10" />}
                <Link
                  href={section.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`${item} relative ${
                    active ? "text-ink" : "text-white/55 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {/* Píldora blanca: con layoutId, Motion la desliza hasta la nueva sección */}
                  {active && (
                    <motion.span
                      layoutId={expanded ? "pill-mobile" : "pill-desktop"}
                      className="absolute inset-0 rounded-2xl bg-white"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative shrink-0">
                    <Icon className="size-[18px]" strokeWidth={active ? 2.25 : 1.75} />
                    {/* Puntito cuando la barra está cerrada */}
                    {(badges[section.href] ?? 0) > 0 && (
                      <span
                        className={`absolute -right-1 -top-1 size-2 rounded-full bg-lavender ring-2 ring-ink transition-opacity ${
                          expanded ? "opacity-0" : "group-hover/rail:opacity-0 group-focus-within/rail:opacity-0"
                        }`}
                      />
                    )}
                  </span>
                  <span className={`${label} relative ${active ? "font-medium" : ""}`}>{section.label}</span>
                  {/* Número cuando la barra está abierta */}
                  {(badges[section.href] ?? 0) > 0 && (
                    <span
                      className={`${label} relative ml-auto rounded-full bg-lavender px-2 py-0.5 text-xs font-semibold tabular-nums text-lavender-ink`}
                    >
                      {badges[section.href]}
                    </span>
                  )}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="flex flex-col gap-1.5">
          <a
            href={PORTFOLIO_VISIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${item} text-white/55 hover:bg-white/[0.08] hover:text-white`}
          >
            <ArrowUpRight className="size-[18px] shrink-0" strokeWidth={1.75} />
            <span className={label}>Ver portfolio</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setConfirmLogout(true);
            }}
            className={`${item} w-full text-white/55 hover:bg-white/[0.08] hover:text-white`}
          >
            <LogOut className="size-[18px] shrink-0" strokeWidth={1.75} />
            <span className={label}>Cerrar sesión</span>
          </button>

          <div className="mt-2 flex h-12 items-center gap-3 px-[7px]" title={email}>
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-lavender text-sm font-semibold text-lavender-ink">
              {initial}
            </span>
            <span className={`${label} truncate text-xs text-white/50`}>{email}</span>
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      {/* ───── Escritorio: barra flotante que se expande ───── */}
      <aside
        className="group/rail fixed bottom-4 left-4 top-4 z-50 hidden w-[68px] flex-col overflow-hidden rounded-[28px] bg-ink px-2.5 py-3 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.45)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:w-60 focus-within:w-60 lg:flex"
      >
        {nav(false)}
      </aside>

      {/* ───── Móvil: barra superior ───── */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-canvas/90 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-ink text-xs font-bold text-white">JS</span>
          <span className="text-sm font-semibold">JSD Admin</span>
        </div>
        <button
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          className="flex size-10 items-center justify-center rounded-full bg-ink text-white"
        >
          <Menu className="size-[18px]" />
        </button>
      </header>

      {/* ───── Móvil: menú deslizable ───── */}
      <div
        className={`fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px] transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
      />
      <aside
        className={`fixed bottom-3 left-3 top-3 z-50 flex w-64 flex-col rounded-[28px] bg-ink px-2.5 py-3 transition-transform duration-300 lg:hidden ${
          open ? "translate-x-0" : "-translate-x-[110%]"
        }`}
        aria-hidden={!open}
      >
        <button
          onClick={() => setOpen(false)}
          aria-label="Cerrar menú"
          className="absolute right-3 top-3.5 flex size-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
        >
          <X className="size-[18px]" />
        </button>
        {nav(true)}
      </aside>

      <ConfirmDialog
        open={confirmLogout}
        variant="confirm"
        icon={LogOut}
        title="¿Cerrar sesión?"
        description="Tendrás que volver a ingresar tu correo y contraseña para entrar al panel."
        confirmLabel="Cerrar sesión"
        pending={loggingOut}
        pendingLabel="Cerrando sesión..."
        onConfirm={() => startLogout(() => logout())}
        onClose={closeLogout}
      />
    </>
  );
}
