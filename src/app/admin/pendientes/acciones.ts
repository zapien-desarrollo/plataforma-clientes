"use server";

import { refresh, revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { Constants, type Database } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

type Tipo = Database["public"]["Enums"]["tipo_pendiente"];
export type EstadoPendiente = { error?: string; ok?: string } | null;

function leer(fd: FormData) {
  const titulo = String(fd.get("titulo") ?? "").trim();
  const descripcion = String(fd.get("descripcion") ?? "").trim() || null;
  const tutorial_id = String(fd.get("tutorial_id") ?? "") || null;
  return { titulo, descripcion, tutorial_id };
}

function listo() {
  revalidatePath("/admin");
  refresh();
}

export async function crearPendiente(clienteId: string, _prev: EstadoPendiente, fd: FormData): Promise<EstadoPendiente> {
  await requireStaff();
  const datos = leer(fd);
  const tipo = String(fd.get("tipo") ?? "") as Tipo;
  if (!Constants.public.Enums.tipo_pendiente.includes(tipo)) return { error: "Elegí el tipo de pendiente." };
  if (!datos.titulo) return { error: "Escribí el título: es lo que ve el cliente." };

  const supabase = await createClient();
  const { data: ultimo } = await supabase
    .from("pendientes")
    .select("orden")
    .eq("cliente_id", clienteId)
    .order("orden", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase
    .from("pendientes")
    .insert({ ...datos, tipo, cliente_id: clienteId, orden: (ultimo?.orden ?? 0) + 10 });
  if (error) return { error: "No se pudo crear el pendiente. Probá de nuevo." };
  listo();
  return { ok: "Pendiente agregado." };
}

export async function editarPendiente(id: string, _prev: EstadoPendiente, fd: FormData): Promise<EstadoPendiente> {
  await requireStaff();
  const datos = leer(fd);
  if (!datos.titulo) return { error: "El título no puede quedar vacío." };
  const supabase = await createClient();
  const { error } = await supabase.from("pendientes").update(datos).eq("id", id);
  if (error) return { error: "No se pudieron guardar los cambios." };
  listo();
  return { ok: "Guardado." };
}

export async function cambiarEstadoPendiente(id: string, hecho: boolean): Promise<EstadoPendiente> {
  await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase
    .from("pendientes")
    .update(hecho ? { estado: "completado", completado_at: new Date().toISOString() } : { estado: "pendiente", completado_at: null })
    .eq("id", id);
  if (error) return { error: "No se pudo cambiar el estado." };
  listo();
  return null;
}

export async function borrarPendiente(id: string): Promise<EstadoPendiente> {
  await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("pendientes").delete().eq("id", id);
  if (error) return { error: "No se pudo borrar el pendiente." };
  listo();
  return null;
}
