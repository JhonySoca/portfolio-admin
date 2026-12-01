"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { dashboard, sections, PORTFOLIO_URL, type Section } from "@/lib/sections";
import { logout } from "@/app/login/actions";

export default function Sidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Una sección está activa si la URL actual empieza con su href
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const NavLink = ({ section }: { section: Section }) => {
    const Icon = section.icon;
    const active = isActive(section.href);
    return (
      <Link
        href={section.href}
        onClick={() => setOpen(false)}
        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
          active
            ? "bg-violet-600/15 text-violet-300"
            : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
        }`}
      >
        <Icon className="size-4.5 shrink-0" />
        {section.label}
      </Link>
    );
  };

  return (
    <>
      {/* Barra superior en móvil */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 py-3 backdrop-blur lg:hidden">
        <span className="font-bold text-white">
          <span className="text-violet-400">JSD</span> Admin
        </span>
        <button
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800"
        >
          <Menu className="size-5" />
        </button>
      </header>

      {/* Fondo oscuro detrás del menú en móvil */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-slate-950 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/" className="text-lg font-bold text-white" onClick={() => setOpen(false)}>
            <span className="text-violet-400">JSD</span> Admin
          </Link>
          <button
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          <NavLink section={dashboard} />
          <p className="px-3 pb-1 pt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Contenido
          </p>
          {sections.map((section) => (
            <NavLink key={section.href} section={section} />
          ))}
        </nav>

        <div className="space-y-1 border-t border-slate-800 p-3">
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-slate-800/60 hover:text-slate-100"
          >
            <ExternalLink className="size-4.5" />
            Ver portfolio
          </a>
          <form action={logout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut className="size-4.5" />
              Cerrar sesión
            </button>
          </form>
          <p className="truncate px-3 pt-2 text-xs text-slate-500" title={email}>
            {email}
          </p>
        </div>
      </aside>
    </>
  );
}
