import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Plan = { id: string; nombre: string; orden: number; resumen: string; incluye: string[]; mantenimiento_incluido: boolean };

/** Los planes, en orden. Los precios no se guardan en la plataforma. */
export const getPlanes = cache(async (): Promise<Plan[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("planes")
    .select("id, nombre, orden, resumen, incluye, mantenimiento_incluido")
    .order("orden");
  return data ?? [];
});

/**
 * WhatsApp de Zapien. Solo para cambiar de plan o activar el mantenimiento (se habla el precio);
 * el resto del soporte va por el chat de la plataforma.
 */
const WHATSAPP_ZAPIEN = "5491164112313";

export function linkWhatsapp(texto: string) {
  return `https://wa.me/${WHATSAPP_ZAPIEN}?text=${encodeURIComponent(texto)}`;
}

type Quien = { nombre: string; nombre_tienda: string };

export const mensajePlan = (c: Quien, plan: string) =>
  `Hola, soy ${c.nombre} de ${c.nombre_tienda}. Quiero pasar al plan ${plan}. ¿Cómo seguimos?`;

export const mensajeMantenimiento = (c: Quien) =>
  `Hola, soy ${c.nombre} de ${c.nombre_tienda}. Quiero activar el mantenimiento de mi tienda. ¿Cómo seguimos?`;
