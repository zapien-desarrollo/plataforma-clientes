# Plan de trabajo

Fases para llevar la plataforma hasta la primera versión completa. Cada fase termina en uno o más
pull requests que se pueden probar en el preview de Vercel. Marcar `[x]` al terminar cada punto.

Las decisiones de producto están en `CLAUDE.md`; acá va solo el orden de trabajo.

## Fase 0 — Base del proyecto

- [x] Crear la app Next.js (App Router, TypeScript) en este repo.
- [x] Tokens de diseño (colores, tipografías, radios, sombras, curva) según `ESTILO-VISUAL.md`.
- [x] Componentes base con la marca: botones (principal, oscuro, secundario), inputs, tarjetas, badges.
      Muestrario en `/muestrario` (restringirlo al admin en la fase 2).
- [x] Crear el proyecto de Supabase (`plataforma-clientes`, `sa-east-1`, plan gratuito).
- [x] Conectar el repo a Vercel (`plataforma-clientes` en `josequispe-freelance`) y cargar las
      variables de entorno.

## Fase 1 — Base de datos y accesos

- [x] Esquema inicial (migraciones en `supabase/migrations/`):
  - `perfiles`: usuario de Auth + rol (`admin`, `equipo`, `cliente`).
  - `planes`: id, nombre, orden, qué incluye (sin precios: los cambios de plan se hablan con Zapien).
  - `clientes`: datos del alta (nombre, mail, rubro, nombre de la tienda, plataforma, plan,
    mantenimiento, link de Drive), etapa, fecha de entrega, links de la tienda.
  - `preguntas` y `respuestas` del formulario.
  - `pendientes`: tipo (formulario, fotos en Drive, acceso de colaborador, otro), estado.
  - `tutoriales`: título, video de YouTube, plan mínimo, plataformas, orden.
  - `mensajes` del chat (con adjuntos) y `pedidos_cambio` con su estado.
- [x] Función única de acceso (plan, mantenimiento, fecha de entrega → qué puede ver) y políticas RLS.
      Prueba en `supabase/tests/accesos.sql`.
- [x] Bucket de Storage para adjuntos del chat, con límite de tamaño y RLS.
- [x] Datos iniciales: los tres planes (sin precios) y preguntas
      provisorias. Los clientes de ejemplo viven en la prueba de accesos, que no deja datos.
- [x] Advisors de seguridad y performance revisados. Quedan como aceptados: las 5 funciones `public.*`
      que llama la app (son su API y validan quién llama) y los índices "sin uso" (base vacía).

## Fase 2 — Login y alta de clientes

- [x] Login con mail y contraseña, recuperar contraseña, cerrar sesión.
- [x] Proxy (`src/proxy.ts`): sesión y login obligatorio. Redirección por rol y pantalla de acceso
      vencido en `src/lib/auth.ts`.
- [x] Admin: alta de cliente que envía la invitación de Supabase y crea los pendientes iniciales;
      el cliente elige su contraseña.
- [x] Admin: lista y ficha de cliente (editar datos, plan, mantenimiento, etapa, fecha de entrega).
- [x] Configuración en Supabase (dueño): URLs de redirección, clave secreta en Vercel y SMTP propio
      (Gmail). Las plantillas con la marca (`supabase/plantillas/`) se pegan en el panel si se quieren.

## Fase 3 — Inicio del cliente

- [x] Layout del cliente: menú (Inicio, Pendientes, Tutoriales, Soporte) y menú de cuenta.
      Pendientes sale del menú al publicar. Las secciones son provisorias hasta su fase.
- [x] Bienvenida personalizada, próximo paso y barra de etapas.
- [x] Accesos rápidos a la tienda cuando está publicada.

## Fase 4 — Pendientes y formulario

- [x] Formulario armado desde las preguntas de la base, filtrado por plan y plataforma; guarda
      el avance aunque no esté completo.
- [x] Pendiente de fotos: botón a la carpeta de Drive y "Ya subí las fotos".
- [x] Pendientes de accesos de colaborador, cada uno con su tutorial ("Ver cómo se hace").
- [x] Admin: ver respuestas, marcar pendientes (y agregar, editar, borrar), editar preguntas.

## Fase 5 — Tutoriales

- [x] Admin: cargar y ordenar tutoriales (link de YouTube, plan mínimo, plataformas).
- [x] Cliente: lista filtrada por plataforma, con candado en los de planes superiores, y reproductor
      embebido (`youtube-nocookie.com`).

## Fase 6 — Soporte

- [x] Chat en tiempo real cliente ↔ admin, con adjuntos.
- [x] Contadores de no leídos (cliente y admin).
- [x] Aviso de horario (lunes a viernes de 9 a 18, hora de Argentina).
- [x] "Pedir un cambio" (solo con mantenimiento) y gestión de estados desde el admin.

## Fase 7 — Mi plan y vencimiento

- [x] Mi plan: qué incluye, qué suma el siguiente, pedir el plan o el mantenimiento por WhatsApp con el mensaje ya escrito.
- [x] Aviso de vencimiento para Tienda sin mantenimiento y pantalla de acceso vencido.

## Fase 8 — Cierre de la primera versión

- [x] Revisión completa en celular y escritorio.
- [x] Prueba de accesos con un cliente de cada plan (y uno vencido): nadie ve lo que no le corresponde.
- [x] Revisión de seguridad y advisors de Supabase.
- [x] Deploy a producción: https://plataforma-clientes-fawn.vercel.app (sale solo con cada merge a `main`).
- [ ] Alta del primer cliente real. Antes, del lado del dueño: pasar Supabase a Pro, activar
      "Leaked password protection", cambiar la contraseña de admin y cargar los tutoriales
      (videos no listados de YouTube).

## Después de la primera versión

- [x] Tipo de trabajo del cliente (tienda nueva o rediseño) y preguntas para cada uno. Si cambian
      plan, mantenimiento, plataforma o tipo y faltan datos, se reabre el formulario; al subir de plan
      se suman los pendientes del plan nuevo.
- [x] Admin: borrar preguntas del formulario (con sus respuestas, avisando cuántas hay).
- [x] Inicio: el nombre del plan del cliente.
- [x] Bienvenida animada (`docs/BIENVENIDA.md`, `src/components/bienvenida/`): se abre sola la
      primera vez y después desde "Ver la bienvenida". Muestrario en `/muestrario/bienvenida`.
- [x] Landing (`zapien-desarrollo/landing-page-josequispe`): botón "Acceso clientes" en el menú,
      que lleva a `/ingresar`. Si la plataforma cambia de dirección, cambiar ese link.
- [x] Novedades: avisos del admin que el cliente ve al entrar, con contador de sin leer, y
      "Avisar a los clientes" al guardar un tutorial.
- [x] Avisos de avance: al cambiar la etapa, novedad para ese cliente y correo; fuera de horario sale a
      las 8:00 del próximo día hábil.

## Para más adelante

- Notificaciones por WhatsApp o push.
- Pasar los mails a un servicio con dominio propio (por ejemplo, Resend); hoy salen por el Gmail del dueño.
- Crear y compartir la carpeta de Drive de cada cliente de forma automática.
- Integración con GoHighLevel.
- Accesos para el equipo (rol `equipo`).
- Dominio propio (y actualizar el link "Acceso clientes" de la landing).
