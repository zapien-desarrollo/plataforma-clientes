"use server";

import { refresh } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { Constants, type Database } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

type Estado = Database["public"]["Enums"]["estado_pedido"];

export async function cambiarEstadoPedido(id: string, fd: FormData) {
  await requireStaff();
  const estado = String(fd.get("estado") ?? "") as Estado;
  if (!Constants.public.Enums.estado_pedido.includes(estado)) return;
  const supabase = await createClient();
  await supabase.from("pedidos_cambio").update({ estado }).eq("id", id);
  refresh();
}
