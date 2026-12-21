"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { PLATAFORMAS, PLATAFORMA_TEXTO } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";
import { SECCIONES_NOVEDAD } from "@/lib/enlaces-novedad";
import { createClient } from "@/lib/supabase/server";

type NovedadInsert = Database["public"]["Tables"]["novedades"]["Insert"];
export type EstadoFormNovedad = { error?: string; errores?: Record<string, string>; valores?: Record<string, string>; plataformas?: string[]; planes?: string[] } | null;

/** Crea o edita una novedad. "publicar" la muestra a los clientes; "guardar" conserva el estado que tenía. */
export async function guardarNovedad(id: string | null, _prev: EstadoFormNovedad, fd: FormData): Promise<EstadoFormNovedad> {
  await requireStaff();
  const campo = (c: string) => String(fd.get(c) ?? "").trim();
  const elegidas = fd.getAll("plataformas").map(String);
  const plataformas = PLATAFORMAS.filter((p) => elegidas.includes(p));
  const valores = Object.fromEntries(["titulo", "texto", "destino", "link", "avisar"].map((c) => [c, campo(c)]));
  const planesElegidos = fd.getAll("planes").map(String);
  const volver = { valores, plataformas: elegidas, planes: planesElegidos };
  const errores: Record<string, string> = {};
  const supabase = await createClient();
  const { data: todos } = await supabase.from("planes").select("id, nombre, orden").order("orden");
  if (!todos) return { ...volver, error: "No se pudo guardar la novedad. Probá de nuevo." };
  const planes = todos.filter((p) => planesElegidos.includes(p.id));

  const datos: NovedadInsert = {
    titulo: campo("titulo"),
    texto: campo("texto") || null,
    enlace: null,
    // Ninguno (o todos) marcados = todos.
    planes: planes.length && planes.length < todos.length ? planes.map((p) => p.id) : null,
    plataformas: plataformas.length && plataformas.length < PLATAFORMAS.length ? plataformas : null,
  };

  if (!datos.titulo) errores.titulo = "Escribí el título de la novedad.";

  const destino = campo("destino");
  if (destino === "link") {
    datos.enlace = linkHttps(campo("link"));
    if (!datos.enlace) errores.link = "Pegá un link completo, que empiece con https://";
  } else if (destino in SECCIONES_NOVEDAD) {
    datos.enlace = destino;
  } else if (destino.startsWith("/tutoriales/")) {
    datos.enlace = destino;
    const { data: tutorial } = await supabase
      .from("tutoriales")
      .select("publicado, plataformas, planes(orden)")
      .eq("id", destino.slice("/tutoriales/".length))
      .maybeSingle();
    // Que nadie reciba el aviso de un video que no puede ver.
    const conVideo = todos.filter((p) => p.orden >= (tutorial?.planes?.orden ?? 0));
    const reciben = datos.planes ? planes : todos;
    const deVideo = tutorial?.plataformas?.length ? tutorial.plataformas : null;
    if (!tutorial?.publicado) {
      errores.destino = "Ese tutorial no está publicado. Publicalo primero o elegí otro.";
    } else if (!reciben.every((p) => conVideo.includes(p))) {
      errores.planes = `El video es solo para ${conVideo.map((p) => p.nombre).join(" y ")}: marcá solo eso.`;
    } else if (deVideo && !(datos.plataformas ?? PLATAFORMAS).every((p) => deVideo.includes(p))) {
      errores.plataformas = `El video es solo para ${deVideo.map((p) => PLATAFORMA_TEXTO[p]).join(" y ")}: marcá solo eso.`;
    }
  }
  if (Object.keys(errores).length) return { ...volver, errores, error: "Revisá los campos marcados." };

  // Publicarla (o volver a avisar) la muestra como nueva a todos los que les toca.
  const publicar = campo("intencion") === "publicar";
  if (publicar || campo("avisar") === "on") datos.publicada_at = new Date().toISOString();

  const { error } = id
    ? await supabase.from("novedades").update(datos).eq("id", id).select("id").single()
    : await supabase.from("novedades").insert(datos);
  if (error) return { ...volver, error: "No se pudo guardar la novedad. Probá de nuevo." };

  revalidatePath("/admin/novedades");
  redirect(`/admin/novedades?ok=${datos.publicada_at ? "publicada" : "guardada"}`);
}

/** La saca de la vista de los clientes y la deja como borrador. */
export async function despublicarNovedad(id: string): Promise<EstadoFormNovedad> {
  await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("novedades").update({ publicada_at: null }).eq("id", id);
  if (error) return { error: "No se pudo pasar a borrador. Probá de nuevo." };
  revalidatePath("/admin/novedades");
  redirect("/admin/novedades?ok=borrador");
}

export async function borrarNovedad(id: string): Promise<EstadoFormNovedad> {
  await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("novedades").delete().eq("id", id);
  if (error) return { error: "No se pudo borrar la novedad. Probá de nuevo." };
  revalidatePath("/admin/novedades");
  redirect("/admin/novedades?ok=borrada");
}

function linkHttps(texto: string): string | null {
  try {
    const url = new URL(texto);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}
