import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Plan = { id: string; nombre: string; orden: number; resumen: string; incluye: string[]; mantenimiento_incluido: boolean };

/** Los planes, en orden. Sin precios: esos no se muestran en la plataforma. */
export const getPlanes = cache(async (): Promise<Plan[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("planes")
    .select("id, nombre, orden, resumen, incluye, mantenimiento_incluido")
    .order("orden");
  return data ?? [];
});

/** Mensaje ya escrito para el chat cuando el cliente toca "Quiero este plan" o "Quiero el mantenimiento". */
export async function mensajeQuiero(quiero: string, planActual: string): Promise<string | null> {
  if (quiero === "mantenimiento") return "Hola, quiero activar el mantenimiento de mi tienda. ¿Cómo seguimos?";
  const planes = await getPlanes();
  const actual = planes.find((p) => p.id === planActual);
  const pedido = planes.find((p) => p.id === quiero);
  if (!pedido || !actual || pedido.orden <= actual.orden) return null;
  return `Hola, quiero pasar al plan ${pedido.nombre}. ¿Cómo seguimos?`;
}
