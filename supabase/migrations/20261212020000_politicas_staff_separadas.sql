-- Aplicada a mano desde el SQL Editor de Supabase el 2026-12-12 (el conector rechazó el
-- apply_migration), por eso no figura en list_migrations del proyecto.
-- Las políticas "staff escribe" eran FOR ALL y se sumaban a las de lectura en cada SELECT
-- (aviso multiple_permissive_policies). Se separan en insert / update / delete; la lectura
-- del staff ya está cubierta por la política "leer" de cada tabla.

do $$
declare
  t text;
begin
  foreach t in array array['planes', 'preguntas', 'tutoriales', 'pendientes'] loop
    execute format('drop policy %I on public.%I', t || ': staff escribe', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check ((select private.es_staff()))',
      t || ': staff crea', t);
    execute format(
      'create policy %I on public.%I for update to authenticated using ((select private.es_staff())) with check ((select private.es_staff()))',
      t || ': staff edita', t);
    execute format(
      'create policy %I on public.%I for delete to authenticated using ((select private.es_staff()))',
      t || ': staff borra', t);
  end loop;
end $$;
