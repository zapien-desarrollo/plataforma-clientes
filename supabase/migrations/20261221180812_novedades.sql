-- Novedades: avisos de Zapien que el cliente ve al entrar (un video nuevo, una función nueva).
--
-- novedades         → las escribe el staff. publicada_at null = borrador. Volver a avisar = publicada_at nuevo.
-- novedades_vistas  → quién vio cada una y cuándo. Está sin leer si no hay fila o si vista_at < publicada_at.
--
-- El cliente ve solo las de su plan y plataforma, publicadas después de que se creó su cuenta
-- (a uno recién llegado no le aparecen avisos viejos).

create table public.novedades (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (btrim(titulo) <> ''),
  texto text,
  -- Página de la plataforma ("/tutoriales/…") o link https. Nunca "//otro-sitio".
  enlace text check (enlace ~ '^(/([^/\\]|$)|https://)'),
  -- Planes (planes.id) y plataformas que la reciben. null = todos.
  planes text[] check (cardinality(planes) > 0),
  plataformas public.plataforma[],
  publicada_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger novedades_updated_at before update on public.novedades
  for each row execute function private.set_updated_at();

create table public.novedades_vistas (
  novedad_id uuid not null references public.novedades (id) on delete cascade,
  usuario_id uuid not null references public.perfiles (id) on delete cascade,
  vista_at timestamptz not null default now(),
  primary key (novedad_id, usuario_id)
);
create index novedades_vistas_usuario_id_idx on public.novedades_vistas (usuario_id);

alter table public.novedades enable row level security;
alter table public.novedades_vistas enable row level security;
revoke all on public.novedades, public.novedades_vistas from anon;
grant select, insert, update, delete on public.novedades, public.novedades_vistas to authenticated, service_role;

-- A diferencia de recurso_visible (plan mínimo), acá cuenta el plan exacto: una novedad puede ir
-- solo a Tienda + Clientes y no a + IA. Es el plan efectivo: sin la mensualidad al día, Tienda.
create function private.novedad_visible(p_planes text[], p_plataformas public.plataforma[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.mi_contexto() ctx
    join public.planes p on p.orden = ctx.orden_plan
    where (p_planes is null or p.id = any (p_planes))
      and (p_plataformas is null or ctx.plataforma = any (p_plataformas))
  );
$$;
revoke all on function private.novedad_visible(text[], public.plataforma[]) from public, anon;
grant execute on function private.novedad_visible(text[], public.plataforma[]) to authenticated;

create policy "novedades: leer" on public.novedades
  for select to authenticated
  using (
    (select private.es_staff())
    or (
      publicada_at <= now()
      and publicada_at >= (select p.created_at from public.perfiles p where p.id = (select auth.uid()))
      and private.novedad_visible(planes, plataformas)
    )
  );
create policy "novedades: staff crea" on public.novedades
  for insert to authenticated with check ((select private.es_staff()));
create policy "novedades: staff edita" on public.novedades
  for update to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));
create policy "novedades: staff borra" on public.novedades
  for delete to authenticated using ((select private.es_staff()));

-- Cada uno marca las suyas, y solo las que puede ver (la subconsulta pasa por la política de arriba).
create policy "novedades_vistas: leer" on public.novedades_vistas
  for select to authenticated
  using (usuario_id = (select auth.uid()) or (select private.es_staff()));
create policy "novedades_vistas: marcar" on public.novedades_vistas
  for insert to authenticated
  with check (
    usuario_id = (select auth.uid())
    and exists (select 1 from public.novedades n where n.id = novedad_id)
  );
create policy "novedades_vistas: volver a marcar" on public.novedades_vistas
  for update to authenticated
  using (usuario_id = (select auth.uid()))
  with check (
    usuario_id = (select auth.uid())
    and exists (select 1 from public.novedades n where n.id = novedad_id)
  );
