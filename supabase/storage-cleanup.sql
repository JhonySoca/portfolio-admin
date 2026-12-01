-- ═══════════════════════════════════════════════════════════════════
--  PERMISO EXTRA PARA EL PANEL: borrar archivos que ya no se usan
--  Ejecutar UNA vez en: Supabase → SQL Editor → New query → Run
--
--  Supabase exige permiso de lectura (SELECT) además de DELETE para
--  poder borrar archivos del bucket. Solo lo damos al administrador.
--  No cambia nada de lo que ve el público: las imágenes siguen siendo públicas.
-- ═══════════════════════════════════════════════════════════════════

drop policy if exists "Admin lista archivos" on storage.objects;

create policy "Admin lista archivos" on storage.objects
  for select to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());
