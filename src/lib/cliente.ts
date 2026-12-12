import "server-only";
import { cache } from "react";
import { requireClienteConAcceso } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** Ficha del cliente con sesión (y acceso vigente). Se resuelve una vez por pedido. */
export const getMiCliente = cache(async () => {
  const { usuario, acceso } = await requireClienteConAcceso();
  const supabase = await createClient();
  const { data: cliente } = await supabase
    .from("clientes")
    .select("id, nombre, nombre_tienda, etapa, plataforma, url_tienda, url_admin_tienda, dominio, link_drive, tipo_trabajo, planes(nombre)")
    .eq("id", acceso.cliente_id)
    .single();
  if (!cliente) throw new Error("No se encontró la ficha del cliente.");
  return { usuario, acceso, cliente };
});

/** Pendientes sin completar, en orden. */
export const getPendientesAbiertos = cache(async () => {
  const { cliente } = await getMiCliente();
  const supabase = await createClient();
  const { data } = await supabase
    .from("pendientes")
    .select("id, tipo, titulo, descripcion")
    .eq("cliente_id", cliente.id)
    .eq("estado", "pendiente")
    .order("orden");
  return data ?? [];
});
