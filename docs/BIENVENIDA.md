# Bienvenida del cliente: instrucciones de diseño

Encargo: diseñar la bienvenida que ve cada cliente la **primera vez** que entra a la plataforma de
clientes de Zapien. Es una pieza corta, animada y personalizada, que agradece, le recuerda su plan y
le muestra dónde está cada cosa.

> **Estado:** implementada (PR #14 y #15). Código en `src/components/bienvenida/`, animaciones en
> `src/app/globals.css`, prueba con datos de ejemplo en `/muestrario/bienvenida`. Se guarda que ya
> se vio en `perfiles.bienvenida_vista_at` (`marcar_bienvenida_vista()`).

## Contexto

Zapien crea o rediseña tiendas online (Tiendanube, Shopify o WooCommerce). Cuando contrata, el
cliente recibe un mail de invitación, elige su contraseña y entra a esta plataforma. Ahí:

- ve en qué etapa está su tienda (Formulario → Diseño → Carga de productos → Revisión → Publicada);
- completa sus **pendientes** (datos, fotos, accesos como colaborador);
- mira **tutoriales** en video para aprender a usar su tienda;
- habla con Zapien por el chat de **soporte**;
- consulta **Mi plan** (menú de la cuenta, arriba a la derecha).

Hoy entra directo a Inicio sin ninguna explicación. La bienvenida resuelve eso.

## Identidad visual (obligatoria)

La fuente de verdad es [`ESTILO-VISUAL.md`](../ESTILO-VISUAL.md), en la raíz del repo. Lo esencial:

- **Paleta sobria:** tinta `#14161A`, blanco hueso `#F7F5F0`, superficie blanca y un único acento
  dorado `#C9A24A` (solo de relleno; como texto sobre claro, `#7A5C14`). Nada de colores chillones,
  degradados llamativos ni el azul o violeta de las librerías.
- **Forma angular:** radio de borde de `2px` en todo.
- **Sin sombras difuminadas.** La única sombra es dura, sin blur: `6px 6px 0 0 #14161A`, para la pieza
  que se quiere destacar.
- **Tipografía:** Montserrat 600/700 para títulos, Inter para texto.
- **Logos:** solo los de `public/marca/`, en la versión que corresponde al fondo.
- **Nada con cara de plantilla.**

## Contenido: 3 pasos

Los textos son una propuesta: se pueden ajustar. Van en español rioplatense, de "vos", con frases
cortas y sin promesas exageradas. Los botones dicen exactamente lo que hacen.

### 1. Gracias

- Agradece y lo saluda por su nombre y el de su tienda.
- Le recuerda su plan (solo el nombre).

> **Gracias por confiar en Zapien, Ana.**
> Arranquemos con Panadería Luna. Tu plan: Tienda + Clientes.

Botón: **Siguiente**.

### 2. Las secciones

Se resalta cada sección del menú, una por vez, con una frase de para qué sirve:

| Sección | Texto propuesto |
|---|---|
| **Pendientes** | Lo que necesitamos de vos para avanzar: tus datos, las fotos y los accesos. |
| **Tutoriales** | Videos cortos para manejar tu tienda sin depender de nadie. |
| **Soporte** | Hablá con nosotros cuando lo necesites. Te respondemos por acá. |
| **Mi plan** (menú de tu nombre) | Qué incluye tu plan y qué suma el siguiente. |

Botón: **Siguiente**.

### 3. Tu primer paso

Lo lleva a lo primero que tiene que hacer.

> **Empezá completando tus datos.**
> Con eso arrancamos a armar tu tienda.

Botones: **Completar mis datos** (lleva al formulario) y **Ir al inicio**.

Siempre visible en los tres pasos: **Saltear** (cierra la bienvenida).

## Variantes según el cliente

| Caso | Qué cambia |
|---|---|
| **Tienda nueva** | Habla de armar la tienda: "Arranquemos con Panadería Luna". |
| **Rediseño** (ya tiene tienda) | Habla de mejorarla: "Vamos a renovar Panadería Luna". |
| **Tienda ya publicada** | No muestra Pendientes. El paso 3 invita a los tutoriales o a Soporte. |
| **Sin pendientes** | El paso 3 explica que ahora le toca a Zapien y lo lleva al inicio. |
| **Plan con mantenimiento** | En Soporte suma: "Desde ahí también podés pedirnos cambios". |

## Animación

- **Poca y con sentido** (lo pide la guía de estilo): que aparezca el texto, que se marque la
  sección del menú de la que se habla y que cambie de paso. Nada de confeti, rebotes ni efectos
  llamativos.
- Curva de la marca: `cubic-bezier(0.22, 1, 0.36, 1)`. Duraciones cortas (alrededor de 200 a 400 ms).
- El resaltado de cada sección puede usar la sombra dura o el subrayado dorado del menú: sin brillos
  ni sombras difuminadas.
- **Movimiento reducido:** a quien tiene activado "reducir movimiento" en su teléfono o computadora le
  llega la misma bienvenida, con cambios sin animación.

## Comportamiento

- Aparece **una sola vez**, la primera vez que entra. Queda guardado en la base de datos, así que no se
  repite en otro dispositivo.
- **Siempre se puede saltear.** Saltearla cuenta como vista.
- Se puede volver a ver desde el menú de la cuenta, con **Ver la bienvenida**.
- No reemplaza a Inicio: aparece sobre Inicio y, al cerrarla, el cliente queda ahí.

## Celular y computadora

Hay que diseñar las dos versiones. Muchos clientes van a entrar desde el celular (pantallas desde
375 px de ancho). En el celular, el menú de secciones queda debajo del logo, en una fila que se
desliza de costado: el resaltado tiene que funcionar ahí también.

## Accesibilidad

- Se maneja con el teclado (Tab, Enter, Escape para saltear).
- El foco queda dentro de la bienvenida mientras está abierta y vuelve a Inicio al cerrarla.
- Contraste suficiente en todos los textos. El dorado de relleno nunca va como texto sobre fondo claro.

## Datos disponibles para personalizar

Para cada cliente, la plataforma ya tiene:

- nombre del cliente y de su tienda;
- plan (Tienda, Tienda + Clientes o Tienda + Clientes + IA) y si tiene mantenimiento;
- plataforma de su tienda (Tiendanube, Shopify o WooCommerce);
- tipo de trabajo (tienda nueva o rediseño);
- etapa de la tienda;
- sus pendientes abiertos (el primero es el "próximo paso").

## Qué entregar

1. Diseño de los 3 pasos, en celular y en computadora.
2. Las variantes de la tabla de arriba, donde cambie algo visible.
3. La animación: un prototipo o una descripción de cada movimiento (qué se mueve, cuánto dura, en qué
   orden).
4. Los textos finales.

## Para quien lo implemente

- La plataforma usa Next.js 16 con Tailwind CSS 4. Los colores, radios, sombras y la curva de animación
  ya están como tokens en `src/app/globals.css` (`bg-ink`, `bg-paper`, `bg-gold`, `text-gold-text`,
  `rounded-brand`, `shadow-hard`, `ease-brand`, `font-display`): no se escriben valores sueltos.
- Componentes base en `src/components/ui/`; muestrario en `/muestrario`.
- Las animaciones se hacen con CSS y las APIs del navegador, sin agregar librerías pesadas.
- Que la bienvenida ya se vio se guarda en la base de datos, con una migración versionada en
  `supabase/migrations/`.
