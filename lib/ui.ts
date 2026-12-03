// Clases compartidas de botones (para que todos se vean igual en el panel)

export const btnPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-50";

export const btnSecondary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-card px-5 text-sm font-medium text-ink transition hover:border-ink/20 hover:bg-field disabled:cursor-not-allowed disabled:opacity-50";

/** Botón rojo para acciones que borran algo */
export const btnDanger =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-rose-ink px-5 text-sm font-medium text-white transition hover:bg-rose-ink/85 disabled:cursor-not-allowed disabled:opacity-50";

/** Botón redondo pequeño con solo un icono */
export const btnIcon =
  "inline-flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-field hover:text-ink disabled:pointer-events-none disabled:opacity-30";
