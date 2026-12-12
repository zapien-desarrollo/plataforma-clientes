# Plan de trabajo

Fases para llevar la plataforma hasta la primera versión completa. Cada fase termina en uno o más
pull requests que se pueden probar en el preview de Vercel. Marcar `[x]` al terminar cada punto.

Las decisiones de producto están en `CLAUDE.md`; acá va solo el orden de trabajo.

## Fase 0 — Base del proyecto

- [x] Crear la app Next.js (App Router, TypeScript) en este repo.
- [x] Tokens de diseño (colores, tipografías, radios, sombras, curva) según `ESTILO-VISUAL.md`.
- [x] Componentes base con la marca: botones (principal, oscuro, secundario), inputs, tarjetas, badges.
      Muestrario en `/muestrario` (restringirlo al admin en la fase 2).
- [ ] Crear el proyecto de Supabase (**confirmar con el dueño** organización y región antes de crearlo).
- [ ] Conectar el repo a Vercel (**confirmar con el dueño** antes de crear el proyecto) y cargar las
      variables de entorno.

## Fase 1 — Base de datos y accesos

- [ ] Esquema inicial (migraciones en `supabase/migrations/`):
  - `perfiles`: usuario de Auth + rol (`admin`, `equipo`, `cliente`).
  - `planes`: id, nombre, orden, qué incluye, precios por moneda.
  - `clientes`: datos del alta (nombre, mail, rubro, nombre de la tienda, plataforma, plan,
    mantenimiento, link de Drive), etapa, fecha de entrega, links de la tienda.
  - `preguntas` y `respuestas` del formulario.
  - `pendientes`: tipo (formulario, fotos en Drive, acceso de colaborador, otro), estado.
  - `tutoriales`: título, video de YouTube, plan mínimo, plataformas, orden.
  - `mensajes` del chat (con adjuntos) y `pedidos_cambio` con su estado.
- [ ] Función única de acceso (plan, mantenimiento, fecha de entrega → qué puede ver) y políticas RLS.
- [ ] Bucket de Storage para adjuntos del chat, con límite de tamaño y RLS.
- [ ] Datos de prueba: los tres planes, preguntas provisorias, un cliente de ejemplo por plan.
- [ ] Advisors de seguridad y performance sin alertas.

## Fase 2 — Login y alta de clientes

- [ ] Login con mail y contraseña, recuperar contraseña, cerrar sesión.
- [ ] Middleware: sesión, redirección por rol (admin → panel, cliente → inicio) y pantalla de
      acceso vencido.
- [ ] Admin: alta de cliente que envía la invitación de Supabase; el cliente elige su contraseña.
- [ ] Admin: lista y ficha de cliente (editar datos, plan, mantenimiento, etapa, fecha de entrega).

## Fase 3 — Inicio del cliente

- [ ] Layout del cliente: menú (Inicio, Pendientes, Tutoriales, Soporte) y menú de cuenta.
- [ ] Bienvenida personalizada, próximo paso y barra de etapas.
- [ ] Accesos rápidos a la tienda cuando está publicada.

## Fase 4 — Pendientes y formulario

- [ ] Formulario armado desde las preguntas de la base, filtrado por plan y plataforma; guarda
      el avance aunque no esté completo.
- [ ] Pendiente de fotos: botón a la carpeta de Drive y "Ya subí las fotos".
- [ ] Pendientes de accesos de colaborador, cada uno con su tutorial.
- [ ] Admin: ver respuestas, marcar pendientes, editar preguntas.

## Fase 5 — Tutoriales

- [ ] Admin: cargar y ordenar tutoriales (link de YouTube, plan mínimo, plataformas).
- [ ] Cliente: lista filtrada por plataforma, con candado en los de planes superiores, y reproductor
      embebido (`youtube-nocookie.com`).

## Fase 6 — Soporte

- [ ] Chat en tiempo real cliente ↔ admin, con adjuntos.
- [ ] Contadores de no leídos (cliente y admin).
- [ ] Aviso de horario (lunes a viernes de 9 a 18, hora de Argentina).
- [ ] "Pedir un cambio" (solo con mantenimiento) y gestión de estados desde el admin.

## Fase 7 — Mi plan y vencimiento

- [ ] Mi plan: qué incluye, qué suma el siguiente, "Quiero este plan" con mensaje al chat.
- [ ] Aviso de vencimiento para Tienda sin mantenimiento y pantalla de acceso vencido.

## Fase 8 — Cierre de la primera versión

- [ ] Revisión completa en celular y escritorio.
- [ ] Prueba de accesos con un cliente de cada plan (y uno vencido): nadie ve lo que no le corresponde.
- [ ] Revisión de seguridad y advisors de Supabase.
- [ ] Deploy a producción (**confirmar con el dueño**) y alta del primer cliente real.

## Para más adelante

- Notificaciones por fuera de la plataforma (mail, WhatsApp o push).
- Servicio propio de envío de mails (el de Supabase tiene un límite bajo por hora).
- Crear y compartir la carpeta de Drive de cada cliente de forma automática.
- Integración con GoHighLevel.
- Accesos para el equipo (rol `equipo`).
- Dominio propio.
