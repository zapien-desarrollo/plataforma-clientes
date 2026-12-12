-- Bienvenida del cliente: se muestra sola la primera vez que entra (en cualquier dispositivo).
alter table public.perfiles
  add column bienvenida_vista_at timestamptz;

-- El cliente no puede editar su perfil (ahí está el rol): solo marcar la bienvenida como vista.
create function public.marcar_bienvenida_vista()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.perfiles
  set bienvenida_vista_at = coalesce(bienvenida_vista_at, now())
  where id = (select auth.uid());
$$;

revoke all on function public.marcar_bienvenida_vista() from public, anon;
grant execute on function public.marcar_bienvenida_vista() to authenticated;
