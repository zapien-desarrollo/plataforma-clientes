-- Avisos de avance: cuando la tienda pasa a la etapa siguiente, el cliente recibe una novedad en la
-- plataforma y un correo. Fuera de horario, el correo queda programado (enviar_at) para las 8:00 del
-- próximo día hábil; el horario y los feriados se calculan en src/lib/horario.ts.
--
-- El correo lo manda la app (src/lib/correos.ts). Cada 5 minutos pg_cron mira si hay alguno para
-- mandar y, solo en ese caso, llama a /api/correos. También reintenta los que fallaron.

-- ---------------------------------------------------------------------------
-- Novedades para un solo cliente (null = según planes y plataformas, como hasta ahora)
-- ---------------------------------------------------------------------------
alter table public.novedades
  add column cliente_id uuid references public.clientes (id) on delete cascade;
create index novedades_cliente_id_idx on public.novedades (cliente_id);

alter policy "novedades: leer" on public.novedades
  using (
    (select private.es_staff())
    or (
      publicada_at <= now()
      and publicada_at >= (select p.created_at from public.perfiles p where p.id = (select auth.uid()))
      and case
        when cliente_id is null then private.novedad_visible(planes, plataformas)
        else cliente_id = (select private.mi_cliente_id())
      end
    )
  );

-- ---------------------------------------------------------------------------
-- Correos: cola y registro de lo enviado. Solo los ve el staff.
-- ---------------------------------------------------------------------------
create table public.correos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  novedad_id uuid references public.novedades (id) on delete set null,
  etapa public.etapa not null,
  asunto text not null check (btrim(asunto) <> ''),
  texto text not null default '',
  enviar_at timestamptz not null,
  enviado_at timestamptz,
  cancelado_at timestamptz,
  -- Cuándo se empezó a mandar por última vez, para que no salga dos veces.
  tomado_at timestamptz,
  intentos smallint not null default 0,
  error text,
  created_at timestamptz not null default now()
);
create index correos_cliente_id_idx on public.correos (cliente_id);
create index correos_novedad_id_idx on public.correos (novedad_id);
create index correos_por_enviar_idx on public.correos (enviar_at)
  where enviado_at is null and cancelado_at is null;

alter table public.correos enable row level security;
revoke all on public.correos from anon, authenticated;
grant select, insert, update on public.correos to authenticated;
grant select, insert, update, delete on public.correos to service_role;

create policy "correos: staff lee" on public.correos
  for select to authenticated using ((select private.es_staff()));
create policy "correos: staff crea" on public.correos
  for insert to authenticated with check ((select private.es_staff()));
create policy "correos: staff edita" on public.correos
  for update to authenticated
  using ((select private.es_staff())) with check ((select private.es_staff()));

-- Reserva los correos que hay que mandar ahora (o uno solo) y suma el intento. Si dos procesos
-- llaman a la vez, cada correo lo recibe uno solo. Máximo 5 intentos, con 10 minutos en el medio.
create function public.tomar_correos(p_id uuid default null)
returns table (id uuid, email text, nombre text, nombre_tienda text, asunto text, texto text)
language sql
security invoker
set search_path = ''
as $$
  with tomados as (
    update public.correos c
    set tomado_at = now(), intentos = c.intentos + 1
    where c.id in (
      select p.id from public.correos p
      where p.enviado_at is null and p.cancelado_at is null
        and p.enviar_at <= now() and p.intentos < 5
        and (p.tomado_at is null or p.tomado_at < now() - interval '10 minutes')
        and (p_id is null or p.id = p_id)
      order by p.enviar_at
      limit 10
      for update skip locked
    )
    returning c.id, c.cliente_id, c.asunto, c.texto
  )
  select t.id, cl.email, cl.nombre, cl.nombre_tienda, t.asunto, t.texto
  from tomados t
  join public.clientes cl on cl.id = t.cliente_id;
$$;
revoke all on function public.tomar_correos(uuid) from public, anon, authenticated;
grant execute on function public.tomar_correos(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- Programador
-- ---------------------------------------------------------------------------
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

-- Si la plataforma cambia de dirección, cambiarla acá y en src/lib/urls.ts. La llamada no lleva
-- clave ni datos: /api/correos solo manda lo que ya tenía que salir.
create function private.despachar_correos()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.correos
    where enviado_at is null and cancelado_at is null
      and enviar_at <= now() and intentos < 5
      and (tomado_at is null or tomado_at < now() - interval '10 minutes')
  ) then
    perform net.http_post(
      url := 'https://plataforma-clientes-fawn.vercel.app/api/correos',
      timeout_milliseconds := 60000
    );
  end if;
end;
$$;
revoke all on function private.despachar_correos() from public, anon, authenticated;

select cron.schedule('despachar-correos', '*/5 * * * *', 'select private.despachar_correos()');
