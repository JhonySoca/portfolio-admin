// Secciones del panel. El sidebar y el dashboard se construyen a partir de esta lista,
// así para agregar una sección nueva solo hay que añadirla aquí.
import {
  Award,
  Briefcase,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Server,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ContentTable } from "./types";

export interface Section {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  table?: ContentTable; // tabla de Supabase que se cuenta en el dashboard
}

export const dashboard: Section = {
  href: "/",
  label: "Dashboard",
  description: "Resumen de tu portfolio",
  icon: LayoutDashboard,
};

export const sections: Section[] = [
  {
    href: "/projects",
    label: "Projects",
    description: "Proyectos de software",
    icon: FolderKanban,
    table: "projects",
  },
  {
    href: "/infrastructure",
    label: "Infrastructure",
    description: "Trabajos de redes e infraestructura",
    icon: Server,
    table: "infrastructure",
  },
  {
    href: "/stack",
    label: "Tech Stack",
    description: "Tecnologías que dominas",
    icon: Layers,
    table: "stacks",
  },
  {
    href: "/certificates",
    label: "Certificates",
    description: "Certificados y cursos",
    icon: Award,
    table: "certificates",
  },
  {
    href: "/experience",
    label: "Experience",
    description: "Experiencia laboral",
    icon: Briefcase,
    table: "experiences",
  },
  {
    href: "/profile",
    label: "Profile",
    description: "Tus datos, foto, CV y redes",
    icon: UserRound,
  },
];

// URL pública del portfolio (para el botón "Ver portfolio")
export const PORTFOLIO_URL =
  process.env.NEXT_PUBLIC_PORTFOLIO_URL ?? "https://portfolio-5uca.vercel.app";
