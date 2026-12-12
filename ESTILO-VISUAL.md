# Estilo visual de Zapien

La plataforma de clientes tiene que verse como parte de la misma marca que la landing
(https://zapien-desarrollo.vercel.app, repo `zapien-desarrollo/landing-page-josequispe`,
`styles.css`). Todo lo de acá sale de ahí y del manual de marca "Zapien" (design system en claude.ai).
Los logos están en `public/marca/`.

## Gustos del dueño

- No quiere diseños genéricos ni con cara de plantilla.
- Nada de verde lima ni de colores chillones o de contraste agresivo.
- La marca es sobria: negro, blanco hueso y un solo acento dorado.

## Colores

| Token | Hex | Uso |
|---|---|---|
| Tinta (`ink`) | `#14161A` | Texto, títulos, botón oscuro, fondos oscuros |
| Blanco hueso (`paper`) | `#F7F5F0` | Fondo general de la página |
| Superficie | `#FFFFFF` | Tarjetas, paneles, inputs |
| Dorado arena (`gold`) | `#C9A24A` | Acento de relleno: botón principal, marcas, destacados. **Nunca como texto sobre fondo claro** |
| Dorado texto | `#7A5C14` | Cuando el acento tiene que ser texto sobre claro (links, etiquetas) |
| Dorado suave | `#F3EAD2` | Fondos de avisos o de lo destacado |
| Gris texto | `#5B5F66` | Texto secundario |
| Línea | `#E2DED5` | Bordes y divisores |
| Línea fuerte | `#80858C` | Bordes de inputs y botones secundarios |
| Oscuro 2 | `#1F2227` | Segundo tono sobre fondos oscuros |
| Texto sobre oscuro | `#F7F5F0` / suave `#A3A7AD` | |
| Error | `#B3410E` | Errores y alertas |
| WhatsApp | `#25D366` | Solo en el botón de WhatsApp |

## Tipografía

- **Títulos:** Montserrat 600/700. Tracking apenas negativo en títulos grandes (`-0.02em`).
- **Texto:** Inter 400, con 500/600 para énfasis y botones. Interlineado 1.6.
- Google Fonts: `family=Inter:wght@400;500;600&family=Montserrat:wght@500;600;700`.
- Tamaños de la landing: h1 `clamp(2.2rem, 4.4vw, 4.5rem)`, título de sección `clamp(1.75rem, 3.4vw, 2.6rem)`,
  bajada `clamp(1.02rem, 0.9rem + 0.3vw, 1.18rem)`. En la plataforma conviene una escala más contenida
  (es una herramienta de uso diario, no una página de venta).

## Forma

- **Angular, como la Z del logo:** radio de borde de `2px` en todo. Nada de tarjetas muy redondeadas.
- **Sin sombras difuminadas.** La única sombra es dura, sin blur: `6px 6px 0 0 #14161A`, y solo para
  destacar una pieza (ej. el plan recomendado). En hover de botones: moverse `-2px, -2px` y mostrar
  `4px 4px 0 0` de sombra dura.
- Bordes finos de `1px` con el color Línea.
- Curva de animación: `cubic-bezier(0.22, 1, 0.36, 1)`. Movimiento poco y con sentido.

## Botones

- **Principal:** fondo dorado `#C9A24A`, texto tinta, semibold. Hover: sube 2px con sombra dura tinta.
- **Oscuro:** fondo tinta, texto blanco hueso. Hover: negro puro.
- **Secundario (ghost):** transparente, borde Línea fuerte, texto tinta. Hover: borde tinta y fondo blanco.
- **Sobre fondo oscuro:** fondo blanco hueso, texto tinta. Hover: sombra dura dorada.
- Tamaño normal `15px 28px` de padding, chico `10px 18px`. Texto `0.94rem`.

## Logos (`public/marca/`)

- `zapien-wordmark-ink.png`: nombre en tinta, para fondos claros.
- `zapien-wordmark-paper.png`: nombre en blanco hueso, para fondos oscuros.
- `zapien-isotipo-ink.png`: solo la Z (avatar, espacios chicos).
- `zapien-logo-paper.png`: logo completo para fondos oscuros.
- `favicon-32.png`, `apple-touch-icon.png`.

## Textos

- Español rioplatense, de "vos": "Subí tus fotos", "Tu tienda está en revisión".
- Frases cortas y claras, sin promesas exageradas ni frases hechas.
- Los botones dicen exactamente lo que hacen ("Enviar pedido", no "Continuar").
