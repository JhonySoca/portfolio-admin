-- ═══════════════════════════════════════════════════════════════════
--  ESTADÍSTICAS DE VISITAS
--  Ejecutar UNA vez en: Supabase → SQL Editor → New query → Run
--
--  El portfolio registra cada página vista (sin guardar IP ni datos
--  personales: solo la página, de qué web vino, el país y el tipo de
--  dispositivo). El panel muestra el resumen.
--  · Los visitantes SOLO pueden registrar visitas (no leerlas).
--  · Solo el administrador puede ver las estadísticas.
--  Se puede ejecutar más de una vez sin romper nada.
-- ═══════════════════════════════════════════════════════════════════

create table if not exists public.page_views (
  id         bigint generated always as identity primary key,
  path       text not null check (char_length(path) between 1 and 300 and left(path, 1) = '/'),
  referrer   text check (char_length(referrer) <= 200),          -- solo el dominio: "linkedin.com"
  country    text check (country ~ '^[A-Z]{2}$'),                -- código de país: "PE"
  device     text not null default 'desktop' check (device in ('mobile', 'tablet', 'desktop')),
  visitor    text not null check (char_length(visitor) between 8 and 64), -- id anónimo al azar
  created_at timestamptz not null default now()
);

create index if not exists page_views_created_at_idx on public.page_views (created_at desc);

-- ── Anti-abuso: máximo 3000 visitas registradas por hora ────────────
create or replace function public.page_views_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.page_views where created_at > now() - interval '1 hour') >= 3000 then
    return null; -- se descarta en silencio
  end if;
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists page_views_rate_limit on public.page_views;
create trigger page_views_rate_limit
  before insert on public.page_views
  for each row execute function public.page_views_rate_limit();

-- ── Seguridad (RLS) ─────────────────────────────────────────────────
alter table public.page_views enable row level security;

drop policy if exists "Cualquiera registra visitas" on public.page_views;
create policy "Cualquiera registra visitas" on public.page_views
  for insert to anon, authenticated
  with check (true);

drop policy if exists "Solo admin ve visitas" on public.page_views;
create policy "Solo admin ve visitas" on public.page_views
  for select to authenticated
  using (public.is_admin());

drop policy if exists "Solo admin borra visitas" on public.page_views;
create policy "Solo admin borra visitas" on public.page_views
  for delete to authenticated
  using (public.is_admin());

revoke all on public.page_views from anon;
grant insert (path, referrer, country, device, visitor) on public.page_views to anon;
grant select, insert, delete on public.page_views to authenticated;

-- ── Resumen para el panel (lo calcula la base de datos) ─────────────
-- security invoker: respeta RLS, así que solo el admin obtiene datos.
create or replace function public.page_view_stats(days int default 30)
returns json
language sql
stable
security invoker
set search_path = ''
as $$
  with params as (
    select
      least(greatest(days, 1), 365) as n,
      (now() at time zone 'America/Lima')::date as today
  ),
  bounds as (
    select n, today, today - (n - 1) as start, today - (2 * n - 1) as prev_start from params
  ),
  all_views as (
    select
      v.path, v.referrer, v.country, v.device, v.visitor,
      (v.created_at at time zone 'America/Lima')::date as day
    from public.page_views v, bounds b
    where v.created_at >= (b.prev_start::timestamp at time zone 'America/Lima')
  ),
  cur as (select a.* from all_views a, bounds b where a.day >= b.start),
  prev as (select a.* from all_views a, bounds b where a.day < b.start)
  select json_build_object(
    'views',         (select count(*) from cur),
    'visitors',      (select count(distinct visitor) from cur),
    'prev_views',    (select count(*) from prev),
    'prev_visitors', (select count(distinct visitor) from prev),
    'daily', (
      select coalesce(json_agg(json_build_object(
        'day', d.day, 'views', coalesce(c.views, 0), 'visitors', coalesce(c.visitors, 0)
      ) order by d.day), '[]'::json)
      from (select generate_series(b.start, b.today, interval '1 day')::date as day from bounds b) d
      left join (
        select day, count(*) as views, count(distinct visitor) as visitors from cur group by day
      ) c on c.day = d.day
    ),
    'pages', (
      select coalesce(json_agg(t), '[]'::json) from (
        select path as label, count(*) as views from cur group by path order by 2 desc, 1 limit 8
      ) t
    ),
    'referrers', (
      select coalesce(json_agg(t), '[]'::json) from (
        select referrer as label, count(*) as views from cur
        where referrer is not null group by referrer order by 2 desc, 1 limit 6
      ) t
    ),
    'countries', (
      select coalesce(json_agg(t), '[]'::json) from (
        select country as label, count(distinct visitor) as views from cur
        where country is not null group by country order by 2 desc, 1 limit 6
      ) t
    ),
    'devices', (
      select coalesce(json_agg(t), '[]'::json) from (
        select device as label, count(distinct visitor) as views from cur group by device order by 2 desc
      ) t
    )
  );
$$;

revoke execute on function public.page_view_stats(int) from anon, public;
grant execute on function public.page_view_stats(int) to authenticated;
