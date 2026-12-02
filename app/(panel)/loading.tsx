// Pantalla de "cargando" que Next.js muestra AL INSTANTE al hacer clic en un enlace,
// mientras la página real se prepara en el servidor. Así el panel nunca se siente congelado.
export default function Loading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Cargando">
      <div className="mb-7 space-y-2.5">
        <div className="h-4 w-20 rounded-full bg-line" />
        <div className="h-9 w-56 rounded-xl bg-line" />
        <div className="h-4 w-96 max-w-full rounded-full bg-line/70" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-4xl border border-line bg-card p-2.5">
            <div className="aspect-[16/10] rounded-[22px] bg-field" />
            <div className="space-y-2 px-2 py-4">
              <div className="h-4 w-2/3 rounded-full bg-line" />
              <div className="h-3 w-1/3 rounded-full bg-line/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
