-- ═══════════════════════════════════════════════════════════════════
--  BANDEJA DE MENSAJES
--  Ejecutar UNA vez en: Supabase → SQL Editor → New query → Run
--
--  El formulario "Contact Me" del portfolio guarda aquí cada mensaje.
--  · Los visitantes SOLO pueden escribir (no pueden leer ni borrar nada).
--  · Solo el administrador puede leer, marcar como leído y eliminar.
--  · Límites anti-spam: tamaños máximos, correo válido y un tope de
--    mensajes por hora para que nadie pueda llenar la base de datos.
--  Se puede ejecutar más de una vez sin romper nada.
-- ═══════════════════════════════════════════════════════════════════

create table if not exists public.messages (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(trim(name)) between 1 and 80),
  email      text not null check (char_length(email) <= 120 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject    text not null check (char_length(trim(subject)) between 1 and 120),
  message    text not null check (char_length(trim(message)) between 1 and 3000),
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists messages_created_at_idx on public.messages (created_at desc);

-- ── Anti-spam: máximo 20 mensajes por hora en total ─────────────────
-- (security definer: la función puede contar aunque el visitante no pueda leer)
create or replace function public.messages_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.messages where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Too many messages, please try again later.';
  end if;
  -- El visitante no decide estos campos
  new.read := false;
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists messages_rate_limit on public.messages;
create trigger messages_rate_limit
  before insert on public.messages
  for each row execute function public.messages_rate_limit();

-- ── Seguridad (RLS) ─────────────────────────────────────────────────
alter table public.messages enable row level security;

drop policy if exists "Cualquiera envía mensajes" on public.messages;
create policy "Cualquiera envía mensajes" on public.messages
  for insert to anon, authenticated
  with check (true);

drop policy if exists "Solo admin lee mensajes" on public.messages;
create policy "Solo admin lee mensajes" on public.messages
  for select to authenticated
  using (public.is_admin());

drop policy if exists "Solo admin edita mensajes" on public.messages;
create policy "Solo admin edita mensajes" on public.messages
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Solo admin elimina mensajes" on public.messages;
create policy "Solo admin elimina mensajes" on public.messages
  for delete to authenticated
  using (public.is_admin());

-- Visitantes: solo insertar (y solo estas columnas). Admin: todo.
revoke all on public.messages from anon;
grant insert (name, email, subject, message) on public.messages to anon;
grant select, insert, update, delete on public.messages to authenticated;
