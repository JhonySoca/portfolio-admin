// Secciones del panel. El sidebar y el dashboard se construyen a partir de esta lista,
// así para agregar una sección nueva solo hay que añadirla aquí.
import {
  Award,
  Briefcase,
  ChartColumn,
  FolderKanban,
  HardDrive,
  Inbox,
  Layers,
  LayoutGrid,
  NotebookPen,
  Server,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ContentTable } from "./types";

export type Tone = "lavender" | "sky" | "mint" | "peach" | "rose" | "sand";

// Clases escritas completas para que Tailwind las detecte
export const TONES: Record<Tone, { bg: string; ink: string }> = {
  lavender: { bg: "bg-lavender", ink: "text-lavender-ink" },
  sky: { bg: "bg-sky", ink: "text-sky-ink" },
  mint: { bg: "bg-mint", ink: "text-mint-ink" },
  peach: { bg: "bg-peach", ink: "text-peach-ink" },
  rose: { bg: "bg-rose", ink: "text-rose-ink" },
  sand: { bg: "bg-sand", ink: "text-sand-ink" },
};

export interface Section {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  tone: Tone;
  table?: ContentTable; // tabla de Supabase que se cuenta en el dashboard
}

export const dashboard: Section = {
  href: "/",
  label: "Dashboard",
  description: "Resumen de tu portfolio",
  icon: LayoutGrid,
  tone: "lavender",
};

export const sections: Section[] = [
  {
    href: "/projects",
    label: "Projects",
    description: "Proyectos de software",
    icon: FolderKanban,
    tone: "lavender",
    table: "projects",
  },
  {
    href: "/infrastructure",
    label: "Infrastructure",
    description: "Redes e infraestructura",
    icon: Server,
    tone: "sky",
    table: "infrastructure",
  },
  {
    href: "/stack",
    label: "Tech Stack",
    description: "Tecnologías que dominas",
    icon: Layers,
    tone: "mint",
    table: "stacks",
  },
  {
    href: "/certificates",
    label: "Certificates",
    description: "Certificados y cursos",
    icon: Award,
    tone: "peach",
    table: "certificates",
  },
  {
    href: "/experience",
    label: "Experience",
    description: "Experiencia laboral",
    icon: Briefcase,
    tone: "rose",
    table: "experiences",
  },
  {
    href: "/profile",
    label: "Profile",
    description: "Tus datos, foto, CV y redes",
    icon: UserRound,
    tone: "sand",
  },
];

// Herramientas privadas del panel (no son contenido del portfolio)
export const tools: Section[] = [
  {
    href: "/stats",
    label: "Estadísticas",
    description: "Visitas de tu portfolio",
    icon: ChartColumn,
    tone: "mint",
  },
  {
    href: "/messages",
    label: "Mensajes",
    description: "Lo que te escriben desde tu portfolio",
    icon: Inbox,
    tone: "lavender",
  },
  {
    href: "/notes",
    label: "Notas y tareas",
    description: "Tu espacio privado para organizarte",
    icon: NotebookPen,
    tone: "sand",
  },
  {
    href: "/files",
    label: "Archivos",
    description: "Lo que subiste a Supabase Storage",
    icon: HardDrive,
    tone: "sky",
  },
];

export const sectionByHref = (href: string) => sections.find((s) => s.href === href)!;

// URL pública del portfolio (para el botón "Ver portfolio")
export const PORTFOLIO_URL =
  process.env.NEXT_PUBLIC_PORTFOLIO_URL ?? "https://portfolio-5uca.vercel.app";

// Enlace de los botones "Ver portfolio": ?notrack=1 marca tu navegador para que
// tus propias visitas no se cuenten en las Estadísticas.
export const PORTFOLIO_VISIT_URL = `${PORTFOLIO_URL}/?notrack=1`;
