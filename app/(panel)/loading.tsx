// Pantalla de "cargando" que Next.js muestra AL INSTANTE al hacer clic en un enlace,
// mientras la página real se prepara en el servidor. Así el panel nunca se siente congelado.
export default function Loading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Cargando">
      <div className="mb-8 space-y-2">
        <div className="h-8 w-48 rounded-lg bg-slate-800" />
        <div className="h-4 w-80 max-w-full rounded bg-slate-800/70" />
      </div>
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="h-12 w-16 rounded-md bg-slate-800" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 rounded bg-slate-800" />
              <div className="h-3 w-1/2 rounded bg-slate-800/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
