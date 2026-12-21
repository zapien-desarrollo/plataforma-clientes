import "server-only";
import { ordenEtapa } from "@/lib/avance";
import { correoConfigurado, despacharCorreos } from "@/lib/correos";
import type { Database } from "@/lib/database.types";
import { fechaHoraAr, momentoDeEnvio } from "@/lib/horario";
import type { createClient } from "@/lib/supabase/server";

type Etapa = Database["public"]["Enums"]["etapa"];
type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * Después de cambiar la etapa de una tienda. Cancela el correo que hubiera quedado programado (ya no
 * corresponde) y, si avanzó y hay aviso, publica la novedad y manda o programa el correo.
 * Si volvió para atrás, además saca las novedades de las etapas que ya no valen.
 * Devuelve el texto para el admin.
 */
export async function avisarAvance(
  supabase: Supabase,
  clienteId: string,
  antes: Etapa,
  ahora: Etapa,
  aviso: { titulo: string; texto: string } | null,
): Promise<string | null> {
  if (antes === ahora) return null;
  const { data: cancelados } = await supabase
    .from("correos")
    .update({ cancelado_at: new Date().toISOString() })
    .eq("cliente_id", clienteId)
    .is("enviado_at", null)
    .is("cancelado_at", null)
    .select("id");

  if (ordenEtapa(ahora) < ordenEtapa(antes)) {
    const { data } = await supabase.from("correos").select("novedad_id, etapa").eq("cliente_id", clienteId).not("novedad_id", "is", null);
    const viejas = (data ?? []).filter((c) => ordenEtapa(c.etapa) > ordenEtapa(ahora)).map((c) => c.novedad_id!);
    if (viejas.length) await supabase.from("novedades").delete().in("id", viejas);
    return cancelados?.length ? "Cancelamos el correo que estaba programado." : null;
  }
  if (!aviso) return cancelados?.length ? "No le avisamos, y cancelamos el correo que estaba programado." : null;

  const { data: novedad, error: errorNovedad } = await supabase
    .from("novedades")
    .insert({ titulo: aviso.titulo, texto: aviso.texto || null, cliente_id: clienteId, publicada_at: new Date().toISOString() })
    .select("id")
    .single();
  const enviarAt = momentoDeEnvio();
  const { data: correo, error: errorCorreo } = await supabase
    .from("correos")
    .insert({
      cliente_id: clienteId,
      novedad_id: novedad?.id ?? null,
      etapa: ahora,
      asunto: aviso.titulo,
      texto: aviso.texto,
      enviar_at: enviarAt.toISOString(),
    })
    .select("id")
    .single();
  if (errorNovedad || errorCorreo) return "No se pudo avisar todo al cliente: revisalo en Avisos de avance.";

  if (enviarAt.getTime() > Date.now()) return `Le avisamos en la plataforma. El correo sale el ${fechaHoraAr(enviarAt)}.`;
  if (!correoConfigurado()) return "Le avisamos en la plataforma. El correo quedó en la cola: falta configurar el envío en el servidor.";
  await despacharCorreos(correo.id).catch(console.error);
  const { data: final } = await supabase.from("correos").select("enviado_at").eq("id", correo.id).single();
  return final?.enviado_at ? "Le avisamos en la plataforma y por correo." : "Le avisamos en la plataforma. El correo no salió: lo reintentamos solos en unos minutos.";
}
