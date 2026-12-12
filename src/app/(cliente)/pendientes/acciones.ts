"use server";

import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { requireClienteConAcceso } from "@/lib/auth";
import { errorDeFormato } from "@/lib/formulario";
import { createClient } from "@/lib/supabase/server";

export type EstadoAccion = { error?: string; ok?: string } | null;

/** El cliente marca hecho un pendiente (fotos, accesos, otros). */
export async function completarPendiente(id: string): Promise<EstadoAccion> {
  await requireClienteConAcceso();
  const supabase = await createClient();
  const { error } = await supabase.rpc("completar_pendiente", { p_pendiente_id: id });
  if (error) {
    if (error.code === "23514") return { error: "Antes completá todas las preguntas obligatorias del formulario." };
    return { error: "No pudimos marcarlo como hecho. Probá de nuevo." };
  }
  revalidatePath("/");
  refresh();
  return { ok: "¡Listo! Ya nos llegó el aviso." };
}

export type EstadoFormulario = {
  error?: string;
  ok?: string;
  errores?: Record<string, string>;
  valores?: Record<string, string>;
} | null;

export async function guardarFormulario(_prev: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const { acceso } = await requireClienteConAcceso();
  const enviar = fd.get("intencion") === "enviar";
  const supabase = await createClient();

  const [{ data: preguntas }, { data: guardadas }] = await Promise.all([
    supabase.from("preguntas").select("id, texto, ayuda, tipo, opciones, obligatoria").order("orden"),
    supabase.from("respuestas").select("pregunta_id").eq("cliente_id", acceso.cliente_id),
  ]);
  if (!preguntas) return { error: "No pudimos cargar el formulario. Recargá la página." };

  const yaGuardada = new Set((guardadas ?? []).map((r) => r.pregunta_id));
  const valores: Record<string, string> = {};
  const errores: Record<string, string> = {};

  for (const p of preguntas) {
    const valor = String(fd.get(`p_${p.id}`) ?? "").trim();
    valores[p.id] = valor;
    if (valor) {
      const error = errorDeFormato(p, valor);
      if (error) errores[p.id] = error;
    } else if (enviar && p.obligatoria) {
      errores[p.id] = "Completá este dato para poder enviar.";
    }
  }

  // Se guarda todo lo que tiene buen formato, aunque falten datos: así no se pierde el avance.
  const filas = preguntas
    .filter((p) => !errores[p.id] || !valores[p.id])
    .filter((p) => valores[p.id] || yaGuardada.has(p.id))
    .map((p) => ({ cliente_id: acceso.cliente_id, pregunta_id: p.id, valor: valores[p.id] }));

  if (filas.length) {
    const { error } = await supabase.from("respuestas").upsert(filas);
    if (error) return { valores, errores, error: "No pudimos guardar tus datos. Probá de nuevo." };
  }

  if (Object.keys(errores).length) {
    return {
      valores,
      errores,
      error: enviar
        ? "Guardamos lo que cargaste, pero falta completar o corregir los datos marcados para enviarlo."
        : "Guardamos tu avance, menos los datos marcados: revisalos.",
    };
  }

  if (!enviar) {
    refresh();
    return { valores, ok: "Guardamos tu avance. Podés seguir cuando quieras." };
  }

  const { data: pendiente } = await supabase
    .from("pendientes")
    .select("id")
    .eq("cliente_id", acceso.cliente_id)
    .eq("tipo", "formulario")
    .eq("estado", "pendiente")
    .limit(1)
    .maybeSingle();
  if (pendiente) {
    const { error } = await supabase.rpc("completar_pendiente", { p_pendiente_id: pendiente.id });
    if (error) return { valores, error: "Guardamos tus datos, pero no pudimos marcar el formulario como enviado. Probá de nuevo." };
  }

  revalidatePath("/");
  redirect("/pendientes?formulario=enviado");
}
