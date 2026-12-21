"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { PLATAFORMAS } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";
import { idDeYoutube } from "@/lib/youtube";

type TutorialInsert = Database["public"]["Tables"]["tutoriales"]["Insert"];
export type EstadoTutorial = { error?: string; errores?: Record<string, string>; valores?: Record<string, string> } | null;

export async function guardarTutorial(id: string | null, _prev: EstadoTutorial, fd: FormData): Promise<EstadoTutorial> {
  await requireStaff();
  const valores = Object.fromEntries([...fd.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
  const errores: Record<string, string> = {};

  const youtubeId = idDeYoutube(String(fd.get("youtube") ?? ""));
  const plataformas = fd.getAll("plataformas").map(String).filter((p) => PLATAFORMAS.includes(p as never)) as NonNullable<TutorialInsert["plataformas"]>;

  const datos = {
    titulo: String(fd.get("titulo") ?? "").trim(),
    descripcion: String(fd.get("descripcion") ?? "").trim() || null,
    youtube_id: youtubeId ?? "",
    plan_minimo: String(fd.get("plan_minimo") ?? ""),
    // Ninguna (o todas) marcadas = todas las plataformas.
    plataformas: plataformas.length && plataformas.length < PLATAFORMAS.length ? plataformas : null,
    orden: Number.parseInt(String(fd.get("orden") ?? "0"), 10) || 0,
    publicado: fd.get("publicado") === "on",
  } satisfies TutorialInsert;

  if (!datos.titulo) errores.titulo = "Escribí el título del tutorial.";
  if (!youtubeId) errores.youtube = "Pegá el link del video de YouTube (por ejemplo, https://youtu.be/…).";
  if (!datos.plan_minimo) errores.plan_minimo = "Elegí el plan mínimo.";
  if (Object.keys(errores).length) return { errores, valores, error: "Revisá los campos marcados." };

  const supabase = await createClient();
  const { data: guardado, error } = id
    ? await supabase.from("tutoriales").update(datos).eq("id", id).select("id").single()
    : await supabase.from("tutoriales").insert(datos).select("id").single();
  if (error) return { valores, error: "No se pudo guardar el tutorial. Probá de nuevo." };

  revalidatePath("/admin/tutoriales");
  revalidatePath("/tutoriales");
  // Un video publicado se puede avisar: la lista ofrece armar la novedad.
  redirect(`/admin/tutoriales?guardado=${datos.publicado ? guardado.id : 1}`);
}

/** Borra el tutorial. Los pendientes que lo usaban quedan sin tutorial. */
export async function borrarTutorial(id: string): Promise<EstadoTutorial> {
  await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("tutoriales").delete().eq("id", id);
  if (error) return { error: "No se pudo borrar el tutorial." };
  // Las novedades que lo anunciaban quedan sin el botón, para que no lleve a una página que no existe.
  await supabase.from("novedades").update({ enlace: null }).eq("enlace", `/tutoriales/${id}`);
  revalidatePath("/admin/tutoriales");
  revalidatePath("/tutoriales");
  redirect("/admin/tutoriales");
}
