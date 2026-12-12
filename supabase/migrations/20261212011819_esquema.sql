-- Esquema inicial de la plataforma de clientes.
-- Las reglas de acceso (RLS) están en la migración siguiente.

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------
create type public.rol as enum ('admin', 'equipo', 'cliente');
create type public.plataforma as enum ('tiendanube', 'shopify', 'woocommerce');
create type public.etapa as enum ('formulario', 'diseno', 'carga_productos', 'revision', 'publicada');
create type public.moneda as enum ('ARS', 'USD');
create type public.tipo_pendiente as enum ('formulario', 'fotos_drive', 'acceso_colaborador', 'otro');
create type public.estado_pendiente as enum ('pendiente', 'completado');
create type public.tipo_pregunta as enum ('texto', 'texto_largo', 'numero', 'email', 'telefono', 'opcion');
create type public.estado_pedido as enum ('recibido', 'en_curso', 'listo');

-- Funciones internas: este esquema no se expone por la API.
create schema if not exists private;
revoke all on schema private from public, anon;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Fecha de hoy en Argentina (los vencimientos se cuentan en días de acá).
create function private.hoy_ar()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'America/Argentina/Buenos_Aires')::date;
$$;

-- ---------------------------------------------------------------------------
-- Planes
-- ---------------------------------------------------------------------------
create table public.planes (
  id text primary key,
  nombre text not null,
  orden smallint not null unique,
  resumen text not null default '',
  incluye text[] not null default '{}',
  -- true: la mensualidad incluye mantenimiento (Tienda + Clientes, + IA).
  -- false: el mantenimiento es opcional (Tienda).
  mantenimiento_incluido boolean not null,
  precio_ars numeric(12, 2),
  precio_mensual_ars numeric(12, 2),
  precio_usd numeric(12, 2),
  precio_mensual_usd numeric(12, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.planes.precio_mensual_ars is
  'Mensualidad. En el plan Tienda es el precio del mantenimiento opcional.';

-- ---------------------------------------------------------------------------
-- Perfiles: uno por usuario de Auth. El rol solo lo cambia el admin.
-- ---------------------------------------------------------------------------
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rol public.rol not null default 'cliente',
  nombre text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Clientes: un cliente = una tienda.
-- ---------------------------------------------------------------------------
create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  -- Se completa solo cuando el cliente acepta la invitación (ver private.nuevo_usuario).
  usuario_id uuid unique references auth.users (id) on delete set null,
  nombre text not null,
  email text not null unique,
  rubro text,
  nombre_tienda text not null,
  plataforma public.plataforma not null,
  plan_id text not null references public.planes (id),
  -- Plan Tienda: mantenimiento opcional. Planes con mensualidad: mensualidad al día.
  mantenimiento_activo boolean not null default false,
  moneda public.moneda not null default 'ARS',
  link_drive text,
  etapa public.etapa not null default 'formulario',
  -- Se guarda sola al pasar a "publicada" (se puede corregir).
  fecha_entrega date,
  url_tienda text,
  url_admin_tienda text,
  dominio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clientes_email_minusculas check (email = lower(email)),
  constraint clientes_entrega_si_publicada check (etapa <> 'publicada' or fecha_entrega is not null)
);
create index clientes_plan_id_idx on public.clientes (plan_id);

create function private.clientes_fecha_entrega()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.etapa = 'publicada' and new.fecha_entrega is null then
    new.fecha_entrega = private.hoy_ar();
  end if;
  return new;
end;
$$;

create trigger clientes_fecha_entrega
before insert or update of etapa, fecha_entrega on public.clientes
for each row execute function private.clientes_fecha_entrega();

-- ---------------------------------------------------------------------------
-- Formulario de onboarding
-- ---------------------------------------------------------------------------
create table public.preguntas (
  id uuid primary key default gen_random_uuid(),
  clave text not null unique,
  texto text not null,
  ayuda text,
  tipo public.tipo_pregunta not null default 'texto',
  opciones text[],
  obligatoria boolean not null default true,
  plan_minimo text not null default 'tienda' references public.planes (id),
  -- null = todas las plataformas.
  plataformas public.plataforma[],
  orden integer not null default 0,
  activa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint preguntas_opciones check (tipo <> 'opcion' or coalesce(cardinality(opciones), 0) > 0)
);
create index preguntas_plan_minimo_idx on public.preguntas (plan_minimo);

create table public.respuestas (
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  pregunta_id uuid not null references public.preguntas (id) on delete cascade,
  valor text not null check (char_length(valor) <= 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (cliente_id, pregunta_id)
);
create index respuestas_pregunta_id_idx on public.respuestas (pregunta_id);

-- ---------------------------------------------------------------------------
-- Tutoriales (videos no listados de YouTube)
-- ---------------------------------------------------------------------------
create table public.tutoriales (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text,
  youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  plan_minimo text not null default 'tienda' references public.planes (id),
  plataformas public.plataforma[],
  orden integer not null default 0,
  publicado boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tutoriales_plan_minimo_idx on public.tutoriales (plan_minimo);

-- ---------------------------------------------------------------------------
-- Pendientes del cliente
-- ---------------------------------------------------------------------------
create table public.pendientes (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  tipo public.tipo_pendiente not null,
  titulo text not null,
  descripcion text,
  tutorial_id uuid references public.tutoriales (id) on delete set null,
  estado public.estado_pendiente not null default 'pendiente',
  completado_at timestamptz,
  orden integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index pendientes_cliente_id_idx on public.pendientes (cliente_id);
create index pendientes_tutorial_id_idx on public.pendientes (tutorial_id);

-- ---------------------------------------------------------------------------
-- Chat de soporte y pedidos de cambios
-- ---------------------------------------------------------------------------

-- Los adjuntos son rutas del bucket "adjuntos" y tienen que estar en la carpeta del cliente.
create function private.adjuntos_validos(p_cliente_id uuid, p_adjuntos text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(a like p_cliente_id::text || '/%'), true)
  from unnest(p_adjuntos) as a;
$$;

create table public.mensajes (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  autor_id uuid references auth.users (id) on delete set null,
  de_zapien boolean not null,
  texto text not null default '' check (char_length(texto) <= 5000),
  adjuntos text[] not null default '{}',
  leido_at timestamptz,
  created_at timestamptz not null default now(),
  constraint mensajes_no_vacio check (char_length(texto) > 0 or cardinality(adjuntos) > 0),
  constraint mensajes_adjuntos_del_cliente check (private.adjuntos_validos(cliente_id, adjuntos))
);
create index mensajes_cliente_id_created_at_idx on public.mensajes (cliente_id, created_at);
create index mensajes_autor_id_idx on public.mensajes (autor_id);

-- Un pedido de cambio es un mensaje del chat marcado, con estado.
create table public.pedidos_cambio (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  mensaje_id uuid not null unique references public.mensajes (id) on delete cascade,
  estado public.estado_pedido not null default 'recibido',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index pedidos_cambio_cliente_id_idx on public.pedidos_cambio (cliente_id);

-- ---------------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------------
create trigger planes_updated_at before update on public.planes
  for each row execute function private.set_updated_at();
create trigger perfiles_updated_at before update on public.perfiles
  for each row execute function private.set_updated_at();
create trigger clientes_updated_at before update on public.clientes
  for each row execute function private.set_updated_at();
create trigger preguntas_updated_at before update on public.preguntas
  for each row execute function private.set_updated_at();
create trigger respuestas_updated_at before update on public.respuestas
  for each row execute function private.set_updated_at();
create trigger tutoriales_updated_at before update on public.tutoriales
  for each row execute function private.set_updated_at();
create trigger pendientes_updated_at before update on public.pendientes
  for each row execute function private.set_updated_at();
create trigger pedidos_cambio_updated_at before update on public.pedidos_cambio
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Usuarios nuevos: perfil con rol "cliente" y vínculo con su ficha por mail.
-- El rol nunca sale de los metadatos del usuario (los puede tocar el propio usuario).
-- ---------------------------------------------------------------------------
create function private.nuevo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, new.raw_user_meta_data ->> 'nombre');

  update public.clientes
  set usuario_id = new.id
  where email = lower(new.email)
    and usuario_id is null;

  return new;
end;
$$;

create trigger nuevo_usuario
after insert on auth.users
for each row execute function private.nuevo_usuario();
