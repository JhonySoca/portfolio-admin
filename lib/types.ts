// ═══════════════════════════════════════════════════════════════════
//  Tipos de TypeScript: describen cómo es cada fila de las tablas de
//  Supabase. Si usas un campo que no existe, el editor te avisa.
// ═══════════════════════════════════════════════════════════════════

export interface Project {
  id: number;
  title: string;
  description: string;
  cover_image: string | null;
  gallery: string[];
  technologies: string[];
  features: string[];
  live_demo_url: string | null;
  github_url: string | null;
  sort_order: number;
  created_at: string;
}

export interface Infrastructure {
  id: number;
  title: string;
  category: string;
  summary: string;
  location: string | null;
  role: string | null;
  tools: string[];
  highlights: string[];
  cover_image: string | null;
  media: string[];
  sort_order: number;
  created_at: string;
}

export interface Stack {
  id: number;
  name: string;
  icon: string | null;
  sort_order: number;
  created_at: string;
}

export interface Certificate {
  id: number;
  title: string;
  issuer: string | null;
  image: string | null;
  sort_order: number;
  created_at: string;
}

export interface Experience {
  id: number;
  company: string;
  position: string;
  start_date: string | null;
  end_date: string | null;
  location: string | null;
  responsibilities: string[];
  sort_order: number;
  created_at: string;
}

export interface Profile {
  id: 1;
  full_name: string | null;
  headline: string | null;
  home_description: string | null;
  about_text: string | null;
  profile_photo: string | null;
  cv_file: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  years_experience: number;
  updated_at: string;
}

// Nombres de las tablas que se pueden contar en el dashboard
export type ContentTable =
  | "projects"
  | "infrastructure"
  | "stacks"
  | "certificates"
  | "experiences";

// ── Herramientas privadas del panel (no se muestran en el portfolio) ──

export interface Task {
  id: number;
  title: string;
  done: boolean;
  due_date: string | null; // "2026-12-31"
  created_at: string;
  completed_at: string | null;
}

export type NoteTone = "lavender" | "sky" | "mint" | "peach" | "rose" | "sand";

export interface Note {
  id: number;
  title: string;
  content: string;
  tone: NoteTone;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  created_at: string;
}

// Resumen que devuelve la función page_view_stats de Supabase
export interface RankItem {
  label: string;
  views: number;
}
export interface ViewStats {
  views: number;
  visitors: number;
  prev_views: number;
  prev_visitors: number;
  daily: { day: string; views: number; visitors: number }[];
  pages: RankItem[];
  referrers: RankItem[];
  countries: RankItem[];
  devices: RankItem[];
}
