-- Reglas de acceso. Todo lo que decide qué ve cada cliente está acá, en un solo lugar:
--
--   private.tiene_acceso(...)      → si el cliente puede entrar (etapa, mantenimiento, 30 días).
--   private.orden_plan_efectivo(.) → qué plan cuenta (un plan con mensualidad sin pagar = Tienda).
--   private.mi_contexto()          → el cliente que está usando la plataforma, solo si tiene acceso.
--   private.recurso_visible(...)   → si un tutorial o pregunta corresponde a su plan y plataforma.
--
-- Las políticas RLS de cada tabla usan estas funciones. Ocultar algo en la interfaz no alcanza.

-- ---------------------------------------------------------------------------
-- Funciones de acceso
-- ---------------------------------------------------------------------------

-- Días de acceso después de la entrega para quien no tiene mantenimiento.
create function private.dias_acceso_sin_mantenimiento()
returns integer
language sql
immutable
set search_path = ''
as $$ select 30 $$;

-- Fecha desde la que ya no puede entrar (null = no vence).
create function private.acceso_vence_el(
  p_etapa public.etapa,
  p_mantenimiento_activo boolean,
  p_fecha_entrega date
)
returns date
language sql
immutable
set search_path = ''
as $$
  select case
    when p_etapa <> 'publicada' or p_mantenimiento_activo then null
    else p_fecha_entrega + private.dias_acceso_sin_mantenimiento()
  end;
$$;

create function private.tiene_acceso(
  p_etapa public.etapa,
  p_mantenimiento_activo boolean,
  p_fecha_entrega date
)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    private.hoy_ar() < private.acceso_vence_el(p_etapa, p_mantenimiento_activo, p_fecha_entrega),
    true
  );
$$;

-- Un plan con mensualidad incluida y el mantenimiento cortado cuenta como Tienda.
create function private.orden_plan_efectivo(p_plan_id text, p_mantenimiento_activo boolean)
returns smallint
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p.mantenimiento_incluido and not p_mantenimiento_activo
      then (select min(orden) from public.planes)
    else p.orden
  end
  from public.planes p
  where p.id = p_plan_id;
$$;

create function private.es_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles
    where id = (select auth.uid()) and rol in ('admin', 'equipo')
  );
$$;

-- El cliente del usuario actual, solo si hoy tiene acceso. Sin fila = sin acceso.
create function private.mi_contexto()
returns table (
  cliente_id uuid,
  orden_plan smallint,
  plataforma public.plataforma,
  mantenimiento_activo boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.id,
    private.orden_plan_efectivo(c.plan_id, c.mantenimiento_activo),
    c.plataforma,
    c.mantenimiento_activo
  from public.clientes c
  where c.usuario_id = (select auth.uid())
    and private.tiene_acceso(c.etapa, c.mantenimiento_activo, c.fecha_entrega);
$$;

create function private.mi_cliente_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$ select cliente_id from private.mi_contexto() $$;

create function private.recurso_visible(p_plan_minimo text, p_plataformas public.plataforma[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.mi_contexto() ctx
    join public.planes p on p.id = p_plan_minimo
    where ctx.orden_plan >= p.orden
      and (p_plataformas is null or ctx.plataforma = any (p_plataformas))
  );
$$;

revoke all on all functions in schema private from public, anon;
grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Permisos base: nada para anónimos; RLS en todas las tablas.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;

alter table public.planes enable row level security;
alter table public.perfiles enable row level security;
alter table public.clientes enable row level security;
alter table public.preguntas enable row level security;
alter table public.respuestas enable row level security;
alter table public.tutoriales enable row level security;
alter table public.pendientes enable row level security;
alter table public.mensajes enable row level security;
alter table public.pedidos_cambio enable row level security;

-- ---------------------------------------------------------------------------
-- Planes: los ve cualquier usuario (Mi plan muestra el siguiente). Los edita el staff.
-- ---------------------------------------------------------------------------
create policy "planes: leer" on public.planes
  for select to authenticated using (true);
create policy "planes: staff escribe" on public.planes
  for all to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));

-- ---------------------------------------------------------------------------
-- Perfiles: cada uno ve el suyo; el staff ve y edita todos (incluido el rol).
-- ---------------------------------------------------------------------------
create policy "perfiles: leer el propio o staff" on public.perfiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.es_staff()));
create policy "perfiles: staff edita" on public.perfiles
  for update to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));

-- ---------------------------------------------------------------------------
-- Clientes: el cliente ve su ficha aunque su acceso esté vencido (para mostrarle
-- la pantalla de vencimiento). Solo el staff crea y edita.
-- ---------------------------------------------------------------------------
create policy "clientes: leer la propia o staff" on public.clientes
  for select to authenticated
  using (usuario_id = (select auth.uid()) or (select private.es_staff()));
create policy "clientes: staff crea" on public.clientes
  for insert to authenticated with check ((select private.es_staff()));
create policy "clientes: staff edita" on public.clientes
  for update to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));
create policy "clientes: staff borra" on public.clientes
  for delete to authenticated using ((select private.es_staff()));

-- ---------------------------------------------------------------------------
-- Preguntas: el cliente ve las activas de su plan y plataforma.
-- ---------------------------------------------------------------------------
create policy "preguntas: leer" on public.preguntas
  for select to authenticated
  using (
    (select private.es_staff())
    or (activa and private.recurso_visible(plan_minimo, plataformas))
  );
create policy "preguntas: staff escribe" on public.preguntas
  for all to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));

-- ---------------------------------------------------------------------------
-- Respuestas: el cliente lee y responde las suyas, solo a preguntas que le corresponden.
-- ---------------------------------------------------------------------------
create policy "respuestas: leer" on public.respuestas
  for select to authenticated
  using ((select private.es_staff()) or cliente_id = (select private.mi_cliente_id()));
create policy "respuestas: responder" on public.respuestas
  for insert to authenticated
  with check (
    (select private.es_staff())
    or (
      cliente_id = (select private.mi_cliente_id())
      and exists (
        select 1 from public.preguntas q
        where q.id = pregunta_id and q.activa
          and private.recurso_visible(q.plan_minimo, q.plataformas)
      )
    )
  );
create policy "respuestas: corregir" on public.respuestas
  for update to authenticated
  using ((select private.es_staff()) or cliente_id = (select private.mi_cliente_id()))
  with check (
    (select private.es_staff())
    or (
      cliente_id = (select private.mi_cliente_id())
      and exists (
        select 1 from public.preguntas q
        where q.id = pregunta_id and q.activa
          and private.recurso_visible(q.plan_minimo, q.plataformas)
      )
    )
  );
create policy "respuestas: staff borra" on public.respuestas
  for delete to authenticated using ((select private.es_staff()));

-- ---------------------------------------------------------------------------
-- Tutoriales: la tabla solo devuelve al cliente los que puede ver. Los bloqueados
-- (de un plan superior) se listan con public.mis_tutoriales(), sin el video.
-- ---------------------------------------------------------------------------
create policy "tutoriales: leer" on public.tutoriales
  for select to authenticated
  using (
    (select private.es_staff())
    or (publicado and private.recurso_visible(plan_minimo, plataformas))
  );
create policy "tutoriales: staff escribe" on public.tutoriales
  for all to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));

-- ---------------------------------------------------------------------------
-- Pendientes: el cliente ve los suyos; los marca hechos con public.completar_pendiente().
-- ---------------------------------------------------------------------------
create policy "pendientes: leer" on public.pendientes
  for select to authenticated
  using ((select private.es_staff()) or cliente_id = (select private.mi_cliente_id()));
create policy "pendientes: staff escribe" on public.pendientes
  for all to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));

-- ---------------------------------------------------------------------------
-- Mensajes: cada cliente ve solo su chat. Nadie puede firmar como otro ni hacerse
-- pasar por Zapien. Los "leídos" se marcan con public.marcar_mensajes_leidos().
-- ---------------------------------------------------------------------------
create policy "mensajes: leer" on public.mensajes
  for select to authenticated
  using ((select private.es_staff()) or cliente_id = (select private.mi_cliente_id()));
create policy "mensajes: escribir" on public.mensajes
  for insert to authenticated
  with check (
    autor_id = (select auth.uid())
    and leido_at is null
    and (
      ((select private.es_staff()) and de_zapien)
      or (not de_zapien and cliente_id = (select private.mi_cliente_id()))
    )
  );
create policy "mensajes: staff edita" on public.mensajes
  for update to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));
create policy "mensajes: staff borra" on public.mensajes
  for delete to authenticated using ((select private.es_staff()));

-- ---------------------------------------------------------------------------
-- Pedidos de cambios: solo con mantenimiento activo, sobre un mensaje propio.
-- ---------------------------------------------------------------------------
create policy "pedidos: leer" on public.pedidos_cambio
  for select to authenticated
  using ((select private.es_staff()) or cliente_id = (select private.mi_cliente_id()));
create policy "pedidos: pedir" on public.pedidos_cambio
  for insert to authenticated
  with check (
    (select private.es_staff())
    or (
      estado = 'recibido'
      and exists (
        select 1 from private.mi_contexto() ctx
        where ctx.cliente_id = pedidos_cambio.cliente_id and ctx.mantenimiento_activo
      )
      and exists (
        select 1 from public.mensajes m
        where m.id = mensaje_id
          and m.cliente_id = pedidos_cambio.cliente_id
          and m.autor_id = (select auth.uid())
      )
    )
  );
create policy "pedidos: staff edita" on public.pedidos_cambio
  for update to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));
create policy "pedidos: staff borra" on public.pedidos_cambio
  for delete to authenticated using ((select private.es_staff()));

-- ---------------------------------------------------------------------------
-- Funciones que usa la app
-- ---------------------------------------------------------------------------

-- Estado de acceso del usuario actual. Funciona aunque el acceso esté vencido.
create function public.mi_acceso()
returns table (
  cliente_id uuid,
  tiene_acceso boolean,
  vence_el date,
  plan_id text,
  plan_efectivo text,
  mantenimiento_activo boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.id,
    private.tiene_acceso(c.etapa, c.mantenimiento_activo, c.fecha_entrega),
    private.acceso_vence_el(c.etapa, c.mantenimiento_activo, c.fecha_entrega),
    c.plan_id,
    (select p.id from public.planes p
      where p.orden = private.orden_plan_efectivo(c.plan_id, c.mantenimiento_activo)),
    c.mantenimiento_activo
  from public.clientes c
  where c.usuario_id = (select auth.uid());
$$;

-- Tutoriales de la plataforma del cliente, incluidos los de planes superiores
-- con candado: esos vienen sin video (youtube_id null).
create function public.mis_tutoriales()
returns table (
  id uuid,
  titulo text,
  descripcion text,
  youtube_id text,
  plan_minimo text,
  plan_minimo_nombre text,
  bloqueado boolean,
  orden integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    t.id,
    t.titulo,
    t.descripcion,
    case when ctx.orden_plan >= p.orden then t.youtube_id end,
    t.plan_minimo,
    p.nombre,
    ctx.orden_plan < p.orden,
    t.orden
  from private.mi_contexto() ctx
  join public.tutoriales t
    on t.publicado and (t.plataformas is null or ctx.plataforma = any (t.plataformas))
  join public.planes p on p.id = t.plan_minimo
  order by p.orden, t.orden, t.titulo;
$$;

-- El cliente marca un pendiente como hecho. El del formulario exige todas las
-- preguntas obligatorias respondidas.
create function public.completar_pendiente(p_pendiente_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cliente_id uuid := private.mi_cliente_id();
  v_tipo public.tipo_pendiente;
  v_faltan integer;
begin
  if v_cliente_id is null then
    raise exception 'Sin acceso' using errcode = '42501';
  end if;

  select tipo into v_tipo
  from public.pendientes
  where id = p_pendiente_id and cliente_id = v_cliente_id;

  if not found then
    raise exception 'Pendiente inexistente' using errcode = 'P0002';
  end if;

  if v_tipo = 'formulario' then
    select count(*) into v_faltan
    from public.preguntas q
    where q.activa and q.obligatoria
      and private.recurso_visible(q.plan_minimo, q.plataformas)
      and not exists (
        select 1 from public.respuestas r
        where r.pregunta_id = q.id and r.cliente_id = v_cliente_id and btrim(r.valor) <> ''
      );
    if v_faltan > 0 then
      raise exception 'Faltan % respuestas obligatorias', v_faltan using errcode = '23514';
    end if;
  end if;

  update public.pendientes
  set estado = 'completado', completado_at = now()
  where id = p_pendiente_id and estado = 'pendiente';
end;
$$;

-- Marca como leídos los mensajes del otro lado del chat.
create function public.marcar_mensajes_leidos(p_cliente_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.es_staff() then
    update public.mensajes set leido_at = now()
    where cliente_id = p_cliente_id and not de_zapien and leido_at is null;
  elsif p_cliente_id = private.mi_cliente_id() then
    update public.mensajes set leido_at = now()
    where cliente_id = p_cliente_id and de_zapien and leido_at is null;
  else
    raise exception 'Sin acceso' using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.mi_acceso() from public, anon;
revoke all on function public.mis_tutoriales() from public, anon;
revoke all on function public.completar_pendiente(uuid) from public, anon;
revoke all on function public.marcar_mensajes_leidos(uuid) from public, anon;
grant execute on function public.mi_acceso() to authenticated;
grant execute on function public.mis_tutoriales() to authenticated;
grant execute on function public.completar_pendiente(uuid) to authenticated;
grant execute on function public.marcar_mensajes_leidos(uuid) to authenticated;
