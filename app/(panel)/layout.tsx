// Layout de todas las páginas del panel (las que están dentro de "(panel)").
// Además del middleware, aquí se vuelve a comprobar que eres administrador:
// es la "segunda cerradura" de la puerta.
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { getSession } from "@/lib/auth";
import { logout } from "@/app/login/actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session.isLoggedIn) redirect("/login");

  if (!session.isAdmin) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-4">
        <div className="max-w-sm text-center">
          <ShieldAlert className="mx-auto size-10 text-red-400" />
          <h1 className="mt-4 text-xl font-bold text-white">Acceso denegado</h1>
          <p className="mt-2 text-sm text-slate-400">
            La cuenta {session.email} no tiene permisos de administrador.
          </p>
          <form action={logout} className="mt-6">
            <button className="rounded-lg bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700">
              Cerrar sesión
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh">
      <Sidebar email={session.email} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</div>
      </main>
    </div>
  );
}
