# Plataforma de clientes — Zapien

Plataforma de onboarding y acompañamiento para los clientes de Zapien, a los que se les crea o
rediseña su tienda online. Cada cliente entra con su usuario y ve solo lo que corresponde a su plan;
si sube de plan, se le desbloquean los recursos nuevos.

**Para qué sirve:**

- **A Zapien:** que el cliente complete el formulario y entregue el material sin ir y venir por mensajes,
  y que vea cuándo tiene algo pendiente, para avanzar rápido los dos. Ordena los pedidos de cambios
  del mantenimiento y deja registro del trabajo hecho.
- **Al cliente:** ver en qué etapa está su tienda, aprender a usarla con tutoriales y hablar con
  soporte sin salir de la plataforma.

Se usa distinto en el tiempo: **mientras se arma la tienda** (2–4 semanas) importan los pendientes y
la etapa; **después de publicada** importan los tutoriales y el soporte.

El plan de trabajo por fases está en `docs/PLAN.md`. Mantenerlo al día al terminar cada fase.

## Fuera del alcance (por ahora)

No hacer nada de esto salvo que el dueño lo pida:

- **Pagos:** la plataforma no cobra ni se conecta a medios de pago. El admin marca a mano el plan y
  si el mantenimiento está activo.
- **Otras notificaciones por fuera de la plataforma** (WhatsApp, push). Los únicos mails son los del
  login (invitación, recuperar contraseña) y los de avance de la tienda (ver "Avisos de avance").
- **WhatsApp:** todo el soporte pasa por el chat interno. La única excepción: pedir otro plan o activar
  el mantenimiento (se habla el precio) abre WhatsApp con el mensaje ya escrito (`src/lib/planes.ts`).
- **Integración con GoHighLevel** y **creación automática de carpetas de Drive**: más adelante.

## Stack

- **Next.js 16** (App Router, TypeScript, `src/`). Esta versión cambió APIs respecto de versiones
  anteriores: antes de escribir código de Next, leer la guía que corresponda en
  `node_modules/next/dist/docs/` (ver `AGENTS.md`). Por ejemplo, `middleware` ahora se llama `proxy`
  (`src/proxy.ts`). Están activados `cacheComponents` y `partialPrefetching`.
- El control de acceso y las lecturas sensibles se hacen en Server Components, Server Actions o
  Route Handlers, no en el cliente.
- Login y sesión con Supabase Auth mediante `@supabase/ssr` (cookies), con `src/proxy.ts` que refresca la sesión.
- Chat en tiempo real con Supabase Realtime.
- **Estilos con Tailwind CSS 4.** Los tokens de la marca están en `src/app/globals.css` (`@theme`):
  la paleta, los radios y las sombras por defecto de Tailwind están **borrados**, así que solo existen
  los de la marca (`bg-ink`, `text-gold-text`, `rounded-brand`, `shadow-hard`, `ease-brand`, `font-display`…).
- Componentes base en `src/components/ui/` (Button, ButtonLink, Field, Input, Select, Textarea, Card,
  Badge, Eyebrow, Logo). Usarlos antes de crear estilos nuevos. Muestrario en `/muestrario`.

Comandos: `npm run dev`, `npm run build`, `npm run lint`.

## Plataformas

Se trabaja con **GitHub**, **Vercel** y **Supabase**. Claude tiene acceso a las tres
(`gh` CLI para GitHub, y los conectores MCP de Vercel y Supabase).

- **GitHub:** repo **público** `zapien-desarrollo/plataforma-clientes` (público para poder usar el plan
  Hobby de Vercel). Nunca subir claves ni datos de clientes. Se trabaja en ramas y se entra a
  `main` por pull request. Commits y push solo cuando el dueño lo pide.
- **Vercel:** proyecto `plataforma-clientes` en el equipo `josequispe-freelance` (plan Hobby), conectado
  al repo. Cada PR genera un preview; `main` es producción. Funciones en `gru1` (São Paulo, junto a la base).
  Por ahora se usa la dirección gratuita de Vercel, sin dominio propio: https://plataforma-clientes-fawn.vercel.app
  La landing (`zapien-desarrollo/landing-page-josequispe`) tiene un botón "Acceso clientes" que lleva a
  `/ingresar`: si cambia la dirección, cambiarlo también ahí.
  Las variables de entorno se cargan en Vercel, nunca en el repo (ver `.env.example`); para traerlas
  al local: `vercel env pull`. El conector MCP de Vercel no tiene permiso de escritura en este equipo:
  para crear o cambiar cosas usar la CLI `vercel` con `--scope josequispe-freelance`.
- **Supabase:** proyecto `plataforma-clientes` (ref `ejlzblmbuaqiesoilsio`, región `sa-east-1`, plan gratuito)
  en la organización `josequispe9`. Base de datos Postgres, autenticación y archivos chicos (adjuntos del chat).
  Con el plan gratuito el proyecto se pausa tras una semana sin uso: pasar a Pro antes de sumar clientes reales.
  - Los cambios de esquema van como migraciones versionadas en el repo (`supabase/migrations/`),
    no como cambios sueltos en el panel. Mientras no haya clientes reales se aplican directo al
    proyecto con el conector MCP (`apply_migration`); después, probar antes en una rama de Supabase.
    Tras aplicar una, renombrar el archivo con la versión que devuelve `list_migrations` y
    regenerar `src/lib/database.types.ts`. Si el conector rechaza la migración (pasa con las que
    borran algo), pedirle al dueño que la corra en el SQL Editor y anotarlo en el archivo.
  - **Row Level Security activado en todas las tablas** con datos de clientes.
  - La `service_role` key solo se usa en el servidor; jamás en el navegador ni en el repo.
  - Antes de tocar el esquema, revisar las tablas existentes; después de cambiarlo, correr los advisors
    de seguridad y performance.
- **Google Drive:** las fotos de productos van a una carpeta de Drive por cliente, no a Supabase.
  El admin crea la carpeta, la comparte con el mail de Google del cliente (todos tienen) y pega el link.
- **YouTube:** los tutoriales son videos **no listados** del canal de Zapien, embebidos en la plataforma.
  Que un link se comparta no es un problema: son tutoriales de herramientas que el cliente no tiene.

No crear proyectos, bases ni deploys de producción, ni cambiar dominios, sin confirmarlo con el dueño.

## Base de datos

Tablas en `public`: `planes`, `perfiles` (rol de cada usuario), `clientes` (un cliente = una tienda),
`preguntas`, `respuestas`, `pendientes`, `tutoriales`, `mensajes`, `pedidos_cambio`, `novedades`,
`novedades_vistas`, `correos`. Bucket privado
`adjuntos` (10 MB por archivo, ruta `<cliente_id>/<archivo>`). Realtime activado en `mensajes`.

**Todas las reglas de acceso están en `supabase/migrations/*_accesos.sql`.** Funciones internas
(esquema `private`, no expuesto): `tiene_acceso`, `acceso_vence_el`, `orden_plan_efectivo`,
`mi_contexto`, `mi_cliente_id`, `recurso_visible`, `es_staff`, `pregunta_aplica`, `pregunta_visible`,
`faltan_respuestas`, `novedad_visible`. Si cambia una regla de negocio
(por ejemplo, los 30 días), se cambia ahí y en ningún otro lado.

Funciones que usa la app (`supabase.rpc(...)`):
- `mi_acceso()`: si el usuario puede entrar, cuándo vence y qué plan cuenta. Funciona con el acceso vencido.
- `mis_tutoriales()`: tutoriales de su plataforma; los de planes superiores vienen con `bloqueado` y sin video.
- `completar_pendiente(id)`: el cliente marca un pendiente hecho (el del formulario exige las obligatorias).
- `marcar_mensajes_leidos(cliente_id)`: marca leídos los mensajes del otro lado del chat.
- `marcar_bienvenida_vista()`: el cliente marca vista la bienvenida (`perfiles.bienvenida_vista_at`); se
  abre sola hasta entonces y después desde "Ver la bienvenida" (`src/components/bienvenida/`).

Cómo funciona:
- Al crearse un usuario en Auth, un trigger le crea el perfil con rol `cliente` y lo vincula con la
  ficha de `clientes` que tenga su mismo mail. El rol nunca sale de los metadatos del usuario.
- Para hacer admin a alguien: `update public.perfiles set rol = 'admin' where id = '<uuid>'` (SQL, como dueño).
- Un plan con mensualidad y `mantenimiento_activo = false` cuenta como Tienda (`plan_efectivo`).
- Al pasar un cliente a `publicada` se guarda sola la `fecha_entrega`.
- Cada cliente tiene un **tipo de trabajo** (`tienda_nueva` o `rediseno`) y cada pregunta puede ser
  para todos (`tipos_trabajo` null) o solo para uno de los dos.
- Si cambian el plan, el mantenimiento, la plataforma o el tipo de trabajo y le faltan respuestas
  obligatorias, un trigger le abre (o reabre) el pendiente del formulario. Al subir de plan, la app
  le suma los pendientes del plan nuevo (`src/lib/pendientes-iniciales.ts`).
- **Novedades:** avisos que el admin escribe y el cliente ve en Inicio al entrar, hasta que toca
  "Entendido"; después quedan en `/novedades`. `publicada_at` null = borrador; volver a avisar =
  `publicada_at` nuevo. El cliente recibe solo las de su plan y plataforma publicadas desde que tiene
  cuenta (RLS). Los planes se eligen uno por uno (`planes`, null = todos), no por plan mínimo. Al guardar un tutorial publicado, el admin
  puede armar el aviso con "Avisar a los clientes".
- **Avisos de avance:** al pasar una tienda a una etapa siguiente desde su ficha, el cliente recibe una
  novedad solo para él (`novedades.cliente_id`) y un correo. Los textos por etapa están en
  `src/lib/avance.ts` y el admin los puede cambiar, o no avisar, antes de guardar. El correo sale en el
  momento de lunes a viernes de 8 a 18; si no, a las 8:00 del próximo día hábil (`src/lib/horario.ts`,
  que calcula los feriados nacionales; los puentes no). Cambiar la etapa cancela el que estaba programado.
  La cola es la tabla `correos`: `pg_cron` la mira cada 5 minutos y llama a `/api/correos`, que manda
  (`src/lib/correos.ts`) y reintenta hasta 5 veces. La dirección de la plataforma está en
  `src/lib/urls.ts` y en `private.despachar_correos()`: si cambia, cambiar las dos.
- Los precios no se guardan en la plataforma (ni en la base ni en el repo): los cambios de plan se
  hablan con Zapien. En la base solo está qué incluye cada plan (`planes.incluye`).

**Login (`src/lib/auth.ts`):** `getUsuario`, `requireStaff`, `requireClienteConAcceso` deciden a qué
pantalla va cada uno; lo que ve lo decide RLS. El alta invita con `SUPABASE_SECRET_KEY`
(`src/lib/supabase/admin.ts`, solo servidor). Plantillas de los mails en `supabase/plantillas/`.
Los mails salen por SMTP propio: el Gmail del dueño con una contraseña de aplicación, configurado en el
panel de Supabase (Authentication → Emails → SMTP Settings), nunca en el repo. Para cambiar el remitente
(por ejemplo, a Resend con un dominio propio) se cambia ahí, sin tocar el código.
Los correos de avance los manda la app con `SMTP_USER` y `SMTP_PASS` (variables de Vercel, solo en
producción; por defecto, Gmail): si cambia el remitente, cambiarlo también ahí.

**Prueba de accesos:** `supabase/tests/accesos.sql` (77 verificaciones). Se corre con `execute_sql`
o pegándola en el SQL Editor de Supabase, y siempre deshace todo; tiene que terminar en `PRUEBAS OK`.
No usa `DELETE`: el conector de Supabase pide confirmación para borrar y la rechaza. Correrla después de cada cambio en
las reglas de acceso, y sumarle casos cuando se agreguen tablas o funciones.

## Planes

Hay tres planes. Los precios cambian y dependen del país: **no se guardan en la plataforma**. Lo que
incluye cada plan está en la tabla `planes` (se muestra en "Mi plan").

| Plan (id) | Pago | Incluye (resumen) |
|---|---|---|
| **Tienda** (`tienda`) | Pago único | Tienda en Tiendanube, Shopify o WooCommerce con pagos y envíos, carga de productos, fotos con IA, stock simple, botón de WhatsApp y dominio en la tienda, 30 días de soporte. **Mantenimiento opcional** por mes (cambios de fotos, precios y banners). |
| **Tienda + Clientes** (`tienda_clientes`) | Pago inicial + mensualidad | Todo lo de Tienda, más sistema de clientes en GoHighLevel, cuentas de publicidad Meta y TikTok listas (píxel, catálogo, eventos), conexión con su sistema de stock. Mantenimiento y soporte incluidos en la mensualidad. Es el más pedido. |
| **Tienda + Clientes + IA** (`tienda_clientes_ia`) | Pago inicial + mensualidad | Todo lo anterior, más agente de IA en tienda, WhatsApp, Instagram y Facebook, y seguimiento automático de clientes. La IA se entrena con los productos, precios y forma de hablar del cliente. |

En los tres casos la tienda es del cliente. Si un cliente de Tienda + Clientes o + IA cancela la
mensualidad, en la plataforma **queda como Tienda sin mantenimiento**.

## Accesos

**Quién puede entrar:**

- Todos los clientes, mientras se arma su tienda.
- Después de la entrega, solo quien tiene **mantenimiento activo** (Tienda con mantenimiento, o
  Tienda + Clientes / + IA con la mensualidad al día).
- Tienda sin mantenimiento: el acceso vence **30 días después de la fecha de entrega**. La fecha de
  entrega se guarda sola cuando el admin pasa la tienda a la etapa "Publicada" (y se puede corregir).
  - Antes de vencer: aviso con la fecha ("Tu acceso vence el 15/01") y la opción de activar el mantenimiento.
  - Vencido: **se corta todo**. Al entrar ve solo una pantalla que explica qué perdió y cómo
    recuperarlo ("Para seguir viendo los tutoriales y hablar con soporte, activá el mantenimiento").

**Qué ve cada uno** se decide con dos datos del cliente: su **plan** (y si tiene mantenimiento) y la
**plataforma** de su tienda (`tiendanube`, `shopify`, `woocommerce`). Cada recurso (tutorial, pregunta
del formulario, pendiente) guarda su **plan mínimo** y las **plataformas** a las que aplica.

**Roles:** `admin` (el dueño, por ahora el único usuario de gestión), `equipo` (más adelante) y
`cliente`. Un cliente tiene **una sola tienda**: en el modelo, cliente y tienda son uno a uno.

**Reglas de implementación:**

- El control de acceso se hace **en el servidor**. Ocultar algo en la interfaz no alcanza: la consulta
  tiene que rechazar lo que el plan no incluye. En Supabase esto se apoya en políticas de RLS y en una
  única función de acceso que mira plan, mantenimiento y fecha de entrega.
- Los permisos de cada plan se definen en **un solo lugar** (tabla o módulo de configuración),
  no repartidos en condicionales por todo el código.
- Un cliente nunca puede ver datos de otro cliente (garantizado por RLS, no solo por el código).
- Los recursos de un plan superior **se muestran con candado, no se esconden**: "Disponible en
  Tienda + Clientes". Sobrio, sin bloquear el resto de la pantalla ni presionar con la venta.
- **Nunca se guardan contraseñas del cliente.** Los accesos a Tiendanube, Mercado Pago, Meta, etc.
  se piden como pendientes del tipo "Agregá a Zapien como colaborador", con un tutorial al lado.
- No hay registro abierto: las cuentas de cliente solo las crea el admin.

## Secciones del cliente

| Sección | Qué tiene |
|---|---|
| **Inicio** | Bienvenida con su nombre, el de su tienda y su plan. La primera vez se abre la bienvenida animada (`docs/BIENVENIDA.md`). El próximo paso arriba de todo y la etapa de la tienda en una barra de progreso. Una vez publicada, accesos rápidos: link a la tienda, al panel de administración y dominio. |
| **Pendientes** | Formulario de datos, subir fotos de productos (botón a su carpeta de Drive + "Ya subí las fotos") y accesos para dar como colaborador. Solo mientras se arma la tienda; después sale del menú. |
| **Tutoriales** | Videos de YouTube filtrados por plan y plataforma. Los de planes superiores, con candado. |
| **Novedades** | Avisos de Zapien (videos nuevos, mejoras), con contador de sin leer. Aparece en el menú con la primera. |
| **Soporte** | Chat con Zapien, con adjuntos y aviso de horario. Con mantenimiento, botón **"Pedir un cambio"**: el pedido queda marcado con estado (recibido, en curso, listo). |

**Mi plan** va en el menú de la cuenta (arriba a la derecha): qué incluye su plan, qué suma el
siguiente y el vencimiento si corresponde. "Pedir este plan por WhatsApp" abre WhatsApp con el mensaje ya escrito.

**Etapas de la tienda:** Formulario → Diseño → Carga de productos → Revisión → Publicada.

**Horario de atención** (solo aviso, no bloquea el chat): lunes a viernes de 9 a 18, hora de Argentina
(`America/Argentina/Buenos_Aires`).

## Panel admin

- **Alta de cliente:** el admin carga nombre del cliente, mail, rubro, nombre de la tienda, plataforma,
  plan, mantenimiento y link de la carpeta de Drive. Al guardar, Supabase le manda la invitación para
  que elija su contraseña. Estos datos se usan para personalizar la bienvenida y el formulario
  ("Hola, Ana. Arranquemos con Panadería Luna").
- Lista de clientes con plan, plataforma, etapa, pendientes y mensajes sin leer.
- Cambiar la etapa de la tienda (avisándole al cliente) y la fecha de entrega; ver los avisos enviados.
- Ver las respuestas del formulario.
- Chat con cada cliente y gestión de los pedidos de cambios.
- Cambiar plan y mantenimiento.
- Escribir, publicar, corregir y borrar novedades, y ver cuántos clientes las leyeron.
- Cargar y editar tutoriales (link de YouTube, plan mínimo, plataformas) y las preguntas del formulario.

## Formulario de onboarding

Las preguntas se guardan **en la base, no en el código**, para poder cambiarlas desde el admin. Cada
una tiene tipo, si es obligatoria, plan mínimo, plataformas, para quién (tienda nueva, rediseño o
todos) y orden. Lo que ya cargó el admin en el
alta no se le vuelve a preguntar al cliente.

Preguntas provisorias (el dueño las va a terminar de definir): razón social, CUIT, condición frente
al IVA, dirección fiscal, DNI del titular, teléfono de contacto.

## Diseño: obligatorio en todo momento

@ESTILO-VISUAL.md

Esa guía es la fuente de verdad del diseño y se respeta en **cada** pantalla, componente, mail o PDF
que se haga para la plataforma. Lo más fácil de romper sin darse cuenta:

- Paleta sobria: tinta, blanco hueso y un único acento dorado. Nada de verde lima, colores chillones,
  degradados llamativos ni el azul/violeta por defecto de las librerías de componentes.
- El dorado `#C9A24A` es solo de relleno. Si el acento va como texto sobre fondo claro, usar `#7A5C14`.
- Radio de borde `2px` en todo (botones, tarjetas, inputs, modales, badges).
- Sin sombras difuminadas. Solo la sombra dura `6px 6px 0 0 #14161A` para destacar una pieza
  y `4px 4px 0 0` en el hover de botones.
- Montserrat para títulos, Inter para texto. Escala contenida: es una herramienta de uso diario.
- Logos solo desde `public/marca/`, usando la versión que corresponde al fondo (tinta sobre claro, hueso sobre oscuro).
- Nada con cara de plantilla: si un componente sale de una librería, se adapta a la marca antes de usarlo.

Al implementar:

- Los colores, tipografías, radios, sombras y la curva de animación se definen **una sola vez como tokens**
  (variables CSS o el tema de la herramienta que se elija) con los nombres de la guía (`ink`, `paper`, `gold`…).
  En los componentes no se escriben hex sueltos.
- Si hace falta un color o estilo que la guía no tiene, preguntar antes de inventarlo.

## Textos de la interfaz

- Español rioplatense, de "vos": "Subí tus fotos", "Tu tienda está en revisión".
- Frases cortas y claras, sin promesas exageradas.
- Los botones dicen exactamente lo que hacen ("Enviar pedido", no "Continuar").
- Los mensajes de error explican qué pasó y qué puede hacer el cliente.

## Cómo trabajar en este repo

- El dueño explica los requisitos de a partes: ante una duda sobre planes, accesos o alcance, preguntar
  en lugar de suponer.
- Cambios chicos y revisables, una fase o parte de fase por PR. No agregar dependencias pesadas sin consultarlo.
