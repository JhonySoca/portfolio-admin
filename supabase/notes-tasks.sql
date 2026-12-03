-- ═══════════════════════════════════════════════════════════════════
--  NOTAS Y TAREAS del panel
--  Ejecutar UNA vez en: Supabase → SQL Editor → New query → Run
--
--  A diferencia del contenido del portfolio, estas tablas son PRIVADAS:
--  nadie más que el administrador puede leerlas ni modificarlas.
--  Se puede ejecutar más de una vez sin romper nada.
-- ═══════════════════════════════════════════════════════════════════

-- ── Tareas ──────────────────────────────────────────────────────────
create table if not exists public.tasks (
  id           bigint generated always as identity primary key,
  title        text not null check (char_length(title) between 1 and 200),
  done         boolean not null default false,
  due_date     date,
  created_at   timestamptz not null default now(),
  completed_at timestamptz
);

-- ── Notas ───────────────────────────────────────────────────────────
create table if not exists public.notes (
  id         bigint generated always as identity primary key,
  title      text not null default '' check (char_length(title) <= 120),
  content    text not null default '' check (char_length(content) <= 10000),
  tone       text not null default 'sand'
             check (tone in ('lavender', 'sky', 'mint', 'peach', 'rose', 'sand')),
  pinned     boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Seguridad: solo el administrador (lectura Y escritura) ──────────
alter table public.tasks enable row level security;
alter table public.notes enable row level security;

drop policy if exists "Solo admin" on public.tasks;
create policy "Solo admin" on public.tasks
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Solo admin" on public.notes;
create policy "Solo admin" on public.notes
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Los visitantes anónimos no tienen ningún permiso sobre estas tablas
revoke all on public.tasks, public.notes from anon;
grant select, insert, update, delete on public.tasks, public.notes to authenticated;
