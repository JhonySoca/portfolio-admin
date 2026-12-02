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
