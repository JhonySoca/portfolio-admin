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

/** 2048 → "2 KB" · 5_300_000 → "5,1 MB" */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toLocaleString("es-PE", { maximumFractionDigits: value < 10 ? 1 : 0 })} ${units[unit]}`;
}

/** Hoy → "14:05" · otro día → "2 dic" · otro año → "2 dic 2025" */
export function formatShort(iso: string): string {
  const date = new Date(iso);
  const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
  if (day(date) === day(new Date())) {
    return new Intl.DateTimeFormat("es-PE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ }).format(date);
  }
  const sameYear = day(date).slice(0, 4) === day(new Date()).slice(0, 4);
  return new Intl.DateTimeFormat("es-PE", {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: TZ,
  })
    .format(date)
    .replace(".", "");
}

/** "miércoles, 2 de diciembre de 2026, 14:05" */
export function formatFull(iso: string): string {
  return new Intl.DateTimeFormat("es-PE", { dateStyle: "full", timeStyle: "short", timeZone: TZ }).format(new Date(iso));
}
