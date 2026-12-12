-- Tipo de trabajo (tienda nueva o rediseño) y datos que faltan al cambiar de plan.
--
--   private.pregunta_aplica(...)   → si una pregunta del formulario le corresponde a un cliente
--                                    (plan efectivo, plataforma y tipo de trabajo).
--   private.pregunta_visible(...)  → lo mismo, para el cliente que está usando la plataforma.
--   private.faltan_respuestas(...) → preguntas obligatorias que le corresponden y no respondió.
--   private.pedir_datos_faltantes  → al cambiar plan, mantenimiento, plataforma o tipo de trabajo,
--                                    si faltan datos le abre (o reabre) el pendiente del formulario.

create type public.tipo_trabajo as enum ('tienda_nueva', 'rediseno');

alter table public.clientes
  add column tipo_trabajo public.tipo_trabajo not null default 'tienda_nueva';

-- null = la pregunta es para todos.
alter table public.preguntas
  add column tipos_trabajo public.tipo_trabajo[];

-- ---------------------------------------------------------------------------
-- Funciones
-- ---------------------------------------------------------------------------

create function private.pregunta_aplica(
  p_cliente_id uuid,
  p_plan_minimo text,
  p_plataformas public.plataforma[],
  p_tipos_trabajo public.tipo_trabajo[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.clientes c
    join public.planes p on p.id = p_plan_minimo
    where c.id = p_cliente_id
      and private.orden_plan_efectivo(c.plan_id, c.mantenimiento_activo) >= p.orden
      and (p_plataformas is null or c.plataforma = any (p_plataformas))
      and (p_tipos_trabajo is null or c.tipo_trabajo = any (p_tipos_trabajo))
  );
$$;

-- mi_cliente_id() es null si el cliente no tiene acceso: entonces no ve ninguna.
create function private.pregunta_visible(
  p_plan_minimo text,
  p_plataformas public.plataforma[],
  p_tipos_trabajo public.tipo_trabajo[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.pregunta_aplica(private.mi_cliente_id(), p_plan_minimo, p_plataformas, p_tipos_trabajo);
$$;

create function private.faltan_respuestas(p_cliente_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.preguntas q
  where q.activa and q.obligatoria
    and private.pregunta_aplica(p_cliente_id, q.plan_minimo, q.plataformas, q.tipos_trabajo)
    and not exists (
      select 1 from public.respuestas r
      where r.pregunta_id = q.id and r.cliente_id = p_cliente_id and btrim(r.valor) <> ''
    );
$$;

create function private.pedir_datos_faltantes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sube boolean;
  v_titulo text;
  v_descripcion text;
  v_id uuid;
begin
  if private.faltan_respuestas(new.id) = 0 then
    return null;
  end if;

  -- Ya tiene el formulario abierto: alcanza con eso.
  if exists (
    select 1 from public.pendientes
    where cliente_id = new.id and tipo = 'formulario' and estado = 'pendiente'
  ) then
    return null;
  end if;

  v_sube := private.orden_plan_efectivo(new.plan_id, new.mantenimiento_activo)
          > private.orden_plan_efectivo(old.plan_id, old.mantenimiento_activo);
  v_titulo := case when v_sube then 'Completá los datos de tu nuevo plan' else 'Completá los datos que faltan' end;
  v_descripcion := case
    when v_sube then 'Con tu nuevo plan necesitamos algunos datos más. Lo que ya cargaste queda guardado.'
    else 'Necesitamos algunos datos más. Lo que ya cargaste queda guardado.'
  end;

  select id into v_id
  from public.pendientes
  where cliente_id = new.id and tipo = 'formulario'
  order by completado_at desc nulls last
  limit 1;

  if v_id is not null then
    update public.pendientes
    set estado = 'pendiente', completado_at = null, titulo = v_titulo, descripcion = v_descripcion
    where id = v_id;
  else
    insert into public.pendientes (cliente_id, tipo, titulo, descripcion, orden)
    values (new.id, 'formulario', v_titulo, v_descripcion, 5);
  end if;

  return null;
end;
$$;

create trigger clientes_pedir_datos_faltantes
  after update of plan_id, mantenimiento_activo, plataforma, tipo_trabajo on public.clientes
  for each row execute function private.pedir_datos_faltantes();

revoke all on function private.pregunta_aplica(uuid, text, public.plataforma[], public.tipo_trabajo[]) from public, anon;
revoke all on function private.pregunta_visible(text, public.plataforma[], public.tipo_trabajo[]) from public, anon;
revoke all on function private.faltan_respuestas(uuid) from public, anon;
revoke all on function private.pedir_datos_faltantes() from public, anon, authenticated;
grant execute on function private.pregunta_aplica(uuid, text, public.plataforma[], public.tipo_trabajo[]) to authenticated;
grant execute on function private.pregunta_visible(text, public.plataforma[], public.tipo_trabajo[]) to authenticated;
grant execute on function private.faltan_respuestas(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Las preguntas también se filtran por tipo de trabajo
-- ---------------------------------------------------------------------------

alter policy "preguntas: leer" on public.preguntas
  using (
    (select private.es_staff())
    or (activa and private.pregunta_visible(plan_minimo, plataformas, tipos_trabajo))
  );

alter policy "respuestas: responder" on public.respuestas
  with check (
    (select private.es_staff())
    or (
      cliente_id = (select private.mi_cliente_id())
      and exists (
        select 1 from public.preguntas q
        where q.id = pregunta_id and q.activa
          and private.pregunta_visible(q.plan_minimo, q.plataformas, q.tipos_trabajo)
      )
    )
  );

alter policy "respuestas: corregir" on public.respuestas
  with check (
    (select private.es_staff())
    or (
      cliente_id = (select private.mi_cliente_id())
      and exists (
        select 1 from public.preguntas q
        where q.id = pregunta_id and q.activa
          and private.pregunta_visible(q.plan_minimo, q.plataformas, q.tipos_trabajo)
      )
    )
  );

create or replace function public.completar_pendiente(p_pendiente_id uuid)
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
    v_faltan := private.faltan_respuestas(v_cliente_id);
    if v_faltan > 0 then
      raise exception 'Faltan % respuestas obligatorias', v_faltan using errcode = '23514';
    end if;
  end if;

  update public.pendientes
  set estado = 'completado', completado_at = now()
  where id = p_pendiente_id and estado = 'pendiente';
end;
$$;
