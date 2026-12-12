import Image from "next/image";

// Personajes de los reels de Zapien (dibujos de línea en tinta sobre blanco), en public/bienvenida/.
// Son bustos: asoman por arriba de la tarjeta y el corte del torso queda tapado por ella.
const POSES = {
  // Zapi saludando. El PNG no tiene boca: se la dibuja <BocaZapi>.
  zapi: { src: "/bienvenida/zapi-saludo.webp", w: 520, h: 552, alt: "Zapi, la mascota de Zapien, saludando" },
  explica: { src: "/bienvenida/zapien-explica.webp", w: 594, h: 481, alt: "Personaje de Zapien explicando" },
  pulgar: { src: "/bienvenida/zapien-pulgar-arriba.webp", w: 513, h: 501, alt: "Personaje de Zapien con el pulgar arriba" },
} as const;

export type Pose = keyof typeof POSES;

export function Personaje({ pose }: { pose: Pose }) {
  const p = POSES[pose];
  return (
    <div aria-hidden className="bienvenida-personaje">
      <div className="bienvenida-respira relative">
        <Image src={p.src} width={p.w} height={p.h} alt="" priority className="block h-full w-auto" />
        {pose === "zapi" && <BocaZapi />}
      </div>
    </div>
  );
}

// Centro de la boca dentro del PNG de Zapi (fracción de su tamaño), igual que en los reels.
const BOCA_X = 307 / 520;
const BOCA_Y = 261 / 552;

/**
 * Boca de Zapi en SVG, como en los reels pero en tinta y sin lengua (paleta de la plataforma).
 * Mientras aparece el texto "habla" (abre y cierra en saltos) y después queda la sonrisa.
 * Con movimiento reducido solo se ve la sonrisa.
 */
function BocaZapi() {
  return (
    <svg
      viewBox="-30 -20 60 40"
      className="absolute w-[24%] -translate-x-1/2 -translate-y-1/2 overflow-visible"
      style={{ left: `${BOCA_X * 100}%`, top: `${BOCA_Y * 100}%` }}
    >
      <path
        className="zapi-sonrisa"
        d="M -22 -2 Q 0 8 22 -4"
        stroke="currentColor"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <ellipse className="zapi-boca" cx={0} cy={0} rx={16} ry={12} fill="currentColor" />
    </svg>
  );
}
