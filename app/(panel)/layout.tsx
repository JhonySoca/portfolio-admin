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
        <div className="w-full max-w-sm rounded-4xl border border-line bg-card p-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-rose text-rose-ink">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="mt-5 text-xl font-semibold tracking-tight">Acceso denegado</h1>
          <p className="mt-2 text-sm text-muted">
            La cuenta {session.email} no tiene permisos de administrador.
          </p>
          <form action={logout} className="mt-6">
            <button className="h-11 w-full rounded-full bg-ink text-sm font-medium text-white hover:bg-ink/85">
              Cerrar sesión
            </button>
          </form>
        </div>
      </main>
    );
  }

  // Mensajes sin leer para el contador de la barra lateral (0 si la tabla aún no existe)
  const { count: unread } = await session.supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("read", false);

  return (
    <div className="min-h-dvh">
      <Sidebar email={session.email} badges={{ "/messages": unread ?? 0 }} />
      <main className="lg:pl-[100px]">
        <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:py-8 lg:pr-8">{children}</div>
      </main>
    </div>
  );
}
