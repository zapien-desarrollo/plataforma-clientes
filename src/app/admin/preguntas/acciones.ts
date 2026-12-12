"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { PLATAFORMAS, TIPOS_TRABAJO } from "@/lib/catalogo";
import { Constants, type Database } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

type PreguntaInsert = Database["public"]["Tables"]["preguntas"]["Insert"];
export type EstadoPregunta = { error?: string; errores?: Record<string, string>; valores?: Record<string, string> } | null;

function clave(texto: string) {
  const base = texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 40);
  return `${base || "pregunta"}_${Math.random().toString(36).slice(2, 6)}`;
}

export async function guardarPregunta(id: string | null, _prev: EstadoPregunta, fd: FormData): Promise<EstadoPregunta> {
  await requireStaff();
  const valores = Object.fromEntries([...fd.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
  const errores: Record<string, string> = {};

  const tipo = String(fd.get("tipo") ?? "") as PreguntaInsert["tipo"] & string;
  const opciones = String(fd.get("opciones") ?? "")
    .split("\n")
    .map((o) => o.trim())
    .filter(Boolean);
  const plataformas = fd.getAll("plataformas").map(String).filter((p) => PLATAFORMAS.includes(p as never)) as PreguntaInsert["plataformas"] & string[];

  const datos: Omit<PreguntaInsert, "clave"> = {
    texto: String(fd.get("texto") ?? "").trim(),
    ayuda: String(fd.get("ayuda") ?? "").trim() || null,
    tipo,
    opciones: tipo === "opcion" ? opciones : null,
    obligatoria: fd.get("obligatoria") === "on",
    plan_minimo: String(fd.get("plan_minimo") ?? ""),
    // Ninguna marcada = todas las plataformas.
    plataformas: plataformas.length && plataformas.length < PLATAFORMAS.length ? plataformas : null,
    // "todos" = null; si no, solo ese tipo de trabajo.
    tipos_trabajo: TIPOS_TRABAJO.includes(String(fd.get("para")) as never)
      ? [String(fd.get("para")) as (typeof TIPOS_TRABAJO)[number]]
      : null,
    orden: Number.parseInt(String(fd.get("orden") ?? "0"), 10) || 0,
    activa: id ? fd.get("activa") === "on" : true,
  };

  if (!datos.texto) errores.texto = "Escribí la pregunta.";
  if (!Constants.public.Enums.tipo_pregunta.includes(tipo)) errores.tipo = "Elegí el tipo de respuesta.";
  if (tipo === "opcion" && opciones.length < 2) errores.opciones = "Escribí al menos dos opciones, una por línea.";
  if (!datos.plan_minimo) errores.plan_minimo = "Elegí el plan mínimo.";
  if (Object.keys(errores).length) return { errores, valores, error: "Revisá los campos marcados." };

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("preguntas").update(datos).eq("id", id)
    : await supabase.from("preguntas").insert({ ...datos, clave: clave(datos.texto) });
  if (error) return { valores, error: "No se pudo guardar la pregunta. Probá de nuevo." };

  revalidatePath("/admin/preguntas");
  redirect("/admin/preguntas?guardada=1");
}

/** Borra la pregunta y, con ella, las respuestas que tenga (no se pueden recuperar). */
export async function borrarPregunta(id: string): Promise<EstadoPregunta> {
  await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("preguntas").delete().eq("id", id);
  if (error) return { error: "No se pudo borrar la pregunta. Probá de nuevo." };
  revalidatePath("/admin/preguntas");
  redirect("/admin/preguntas?borrada=1");
}
