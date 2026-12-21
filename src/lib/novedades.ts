import "server-only";
import { cache } from "react";
import { getMiCliente } from "@/lib/cliente";
import { createClient } from "@/lib/supabase/server";

/**
 * Novedades del cliente con sesión, de la más nueva a la más vieja. Cuáles le tocan lo decide RLS
 * (plan, plataforma y las publicadas desde que tiene cuenta). Si Zapien vuelve a avisar, cambia
 * publicada_at y la novedad cuenta otra vez como nueva.
 */
export const getNovedades = cache(async () => {
  const { usuario } = await getMiCliente();
  const supabase = await createClient();
  const { data } = await supabase
    .from("novedades")
    .select("id, titulo, texto, enlace, publicada_at, novedades_vistas(vista_at)")
    .eq("novedades_vistas.usuario_id", usuario.id)
    .not("publicada_at", "is", null)
    .order("publicada_at", { ascending: false })
    .limit(50);
  return (data ?? []).map(({ novedades_vistas: vistas, ...n }) => ({
    ...n,
    nueva: !vistas.some((v) => new Date(v.vista_at) >= new Date(n.publicada_at!)),
  }));
});

export type Novedad = Awaited<ReturnType<typeof getNovedades>>[number];
