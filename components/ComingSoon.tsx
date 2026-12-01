import { Hammer } from "lucide-react";
import PageHeader from "./PageHeader";
import type { Section } from "@/lib/sections";

// Página temporal mientras se construyen los formularios (Fase 4)
export default function ComingSoon({ section }: { section: Section }) {
  return (
    <>
      <PageHeader title={section.label} description={section.description} />
      <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-700 px-6 py-16 text-center">
        <Hammer className="size-8 text-slate-500" />
        <h2 className="mt-3 font-semibold text-slate-200">En construcción</h2>
        <p className="mt-1 max-w-sm text-sm text-slate-400">
          Aquí podrás agregar, editar y eliminar contenido. Se construye en la Fase 4.
        </p>
      </div>
    </>
  );
}
