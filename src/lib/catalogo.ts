import type { Database } from "@/lib/database.types";
import { Constants } from "@/lib/database.types";

type Enums = Database["public"]["Enums"];

/** Textos que se muestran para cada valor de la base. */

export const ETAPAS = Constants.public.Enums.etapa;
export const ETAPA_TEXTO: Record<Enums["etapa"], string> = {
  formulario: "Formulario",
  diseno: "Diseño",
  carga_productos: "Carga de productos",
  revision: "Revisión",
  publicada: "Publicada",
};

export const TIPOS_TRABAJO = Constants.public.Enums.tipo_trabajo;
export const TIPO_TRABAJO_TEXTO: Record<Enums["tipo_trabajo"], string> = {
  tienda_nueva: "Tienda nueva",
  rediseno: "Rediseño (ya tiene tienda)",
};

export const PLATAFORMAS = Constants.public.Enums.plataforma;
export const PLATAFORMA_TEXTO: Record<Enums["plataforma"], string> = {
  tiendanube: "Tiendanube",
  shopify: "Shopify",
  woocommerce: "WooCommerce",
};

/** Fecha "2026-01-15" → "15/01/2026" sin corrimientos de zona horaria. */
export function fechaCorta(iso: string | null | undefined): string {
  if (!iso) return "";
  const [anio, mes, dia] = iso.slice(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
}

/** Momento (timestamp) → "11/12/2026" en hora de Argentina. */
export function fechaAr(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}
