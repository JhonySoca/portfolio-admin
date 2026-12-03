// Formato de fechas en español (hora de Lima)
const TZ = "America/Lima";

/** "1 dic 2026" */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", year: "numeric", timeZone: TZ })
    .format(new Date(iso))
    .replace(".", "");
}

/** "martes, 1 de diciembre" */
export function formatToday(): string {
  return new Intl.DateTimeFormat("es-PE", { weekday: "long", day: "numeric", month: "long", timeZone: TZ }).format(new Date());
}

/** Fecha de hoy en Lima como "2026-12-02" (formato de <input type="date">) */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

/** "5 dic" para fechas sin hora ("2026-12-05"). Se usa UTC para que no cambie de día. */
export function formatDay(date: string): string {
  return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00Z`))
    .replace(".", "");
}
