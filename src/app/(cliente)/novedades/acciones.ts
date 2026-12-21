"use server";

import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { requireClienteConAcceso } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type EstadoNovedad = { error?: string } | null;

/** Marca novedades como leídas. RLS solo deja marcar las propias y las que el cliente puede ver. */
export async function marcarLeidas(ids: string[]): Promise<EstadoNovedad> {
  const { usuario } = await requireClienteConAcceso();
  const supabase = await createClient();
  const vista_at = new Date().toISOString();
  const { error } = await supabase
    .from("novedades_vistas")
    .upsert(ids.map((novedad_id) => ({ novedad_id, usuario_id: usuario.id, vista_at })));
  if (error) return { error: "No pudimos marcarla como leída. Probá de nuevo." };
  refresh();
  return null;
}

/** El botón de la novedad: la marca como leída y lleva a su link. */
export async function abrirNovedad(id: string): Promise<void> {
  const { usuario } = await requireClienteConAcceso();
  const supabase = await createClient();
  const { data } = await supabase.from("novedades").select("enlace").eq("id", id).maybeSingle();
  if (!data?.enlace) redirect("/novedades");
  // Si no se puede marcar, igual se abre: queda como nueva y nada más.
  await supabase.from("novedades_vistas").upsert({ novedad_id: id, usuario_id: usuario.id, vista_at: new Date().toISOString() });
  // El menú (con el contador) está en el layout: sin esto la página nueva lo muestra viejo.
  revalidatePath("/", "layout");
  redirect(data.enlace);
}
