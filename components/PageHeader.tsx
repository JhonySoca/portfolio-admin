import type { ReactNode } from "react";

// Encabezado común de cada página del panel
export default function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: string | null;
  actions?: ReactNode;
  eyebrow?: string; // texto pequeño encima del título
}) {
  return (
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1.5 text-sm text-muted">{eyebrow}</p>}
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] sm:text-[34px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[15px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
