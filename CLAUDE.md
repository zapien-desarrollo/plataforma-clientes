# Plataforma de clientes — Zapien

Plataforma web para los clientes de Zapien a los que se les diseña su tienda online.
Cada cliente entra con su cuenta y ve el estado de su proyecto y las herramientas que le corresponden.
**Lo que cada cliente puede ver y hacer depende del plan que contrató.**

## Estado del proyecto

Recién arranca: todavía no hay código. Por ahora el repo tiene solo la guía visual (`ESTILO-VISUAL.md`)
y los logos (`marca/`).

Pendiente de definir con el dueño (no asumir nada de esto):

- Los planes: cuáles son, qué incluye cada uno y cómo se pasa de uno a otro.
- Qué secciones tiene la plataforma.

Cuando algo de esto se decida, actualizar esta sección y las de abajo.

## Stack

- **Next.js** (App Router, TypeScript). El control de acceso y las lecturas sensibles se hacen en
  Server Components, Server Actions o Route Handlers, no en el cliente.
- Login y sesión con Supabase Auth mediante `@supabase/ssr` (cookies), con middleware que refresca la sesión.

## Plataformas

Decidido: se trabaja con **GitHub**, **Vercel** y **Supabase**. Claude tiene acceso a las tres
(`gh` CLI para GitHub, y los conectores MCP de Vercel y Supabase).

- **GitHub:** repo privado `zapien-desarrollo/plataforma-clientes`. Se trabaja en ramas y se entra a
  `main` por pull request. Commits y push solo cuando el dueño lo pide.
- **Vercel:** hosting y deploys. Cada PR genera un preview; `main` es producción.
  Las variables de entorno se cargan en Vercel, nunca en el repo.
- **Supabase:** base de datos Postgres, autenticación de clientes y almacenamiento de archivos
  (fotos, logos y material que suben los clientes).
  - Los cambios de esquema van como migraciones versionadas en el repo (`supabase/migrations/`),
    no como cambios sueltos en el panel. Probar en local o en una rama de Supabase antes de producción.
  - **Row Level Security activado en todas las tablas** con datos de clientes.
  - La `service_role` key solo se usa en el servidor; jamás en el navegador ni en el repo.
  - Antes de tocar el esquema, revisar las tablas existentes; después de cambiarlo, correr los advisors
    de seguridad y performance.

No crear proyectos, bases ni deploys de producción, ni cambiar dominios, sin confirmarlo con el dueño.

## Planes y accesos

_A completar._ Reglas que valen desde ya:

- El control de acceso por plan se hace **en el servidor**. Ocultar algo en la interfaz no alcanza:
  la API o la consulta tiene que rechazar lo que el plan no incluye. En Supabase esto se apoya en
  políticas de RLS que miran el plan del cliente.
- Los permisos de cada plan se definen en **un solo lugar** (una tabla o un módulo de configuración),
  no repartidos en condicionales por todo el código.
- Un cliente nunca puede ver datos de otro cliente (garantizado por RLS, no solo por el código).
- Si una función no está en el plan del cliente, se muestra de forma clara y sobria qué plan la incluye,
  sin bloquear el resto de la pantalla ni presionar con la venta.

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
- Logos solo desde `marca/`, usando la versión que corresponde al fondo (tinta sobre claro, hueso sobre oscuro).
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
- Cambios chicos y revisables. No agregar dependencias pesadas sin consultarlo.
