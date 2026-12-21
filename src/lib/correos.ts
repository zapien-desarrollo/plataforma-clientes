import "server-only";
import nodemailer from "nodemailer";
import { versionHtml, versionTexto } from "@/lib/plantilla-correo";
import { createAdminClient } from "@/lib/supabase/admin";
import { URL_PLATAFORMA } from "@/lib/urls";

export const correoConfigurado = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

/**
 * Manda los correos que ya tienen que salir (o uno solo). La base reserva cada uno antes de mandarlo,
 * así que se puede llamar varias veces sin que salga repetido. Lo que falla se reintenta solo.
 * Usa la clave secreta: corre también desde el programador, sin sesión.
 */
export async function despacharCorreos(id?: string): Promise<void> {
  // Sin configurar no se reserva nada: quedan en la cola hasta que esté.
  if (!correoConfigurado()) return;
  const supabase = createAdminClient();
  const { data: correos, error } = await supabase.rpc("tomar_correos", id ? { p_id: id } : {});
  if (error) throw new Error(`No se pudo leer la cola de correos: ${error.message}`);
  if (!correos.length) return;
  const { data: etapas } = await supabase
    .from("correos")
    .select("id, etapa")
    .in("id", correos.map((c) => c.id));

  const port = Number(process.env.SMTP_PORT ?? 465);
  const transporte = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });

  for (const c of correos) {
    let resultado: { enviado_at: string; error: null } | { error: string };
    const datos = { ...c, etapa: etapas?.find((e) => e.id === c.id)?.etapa, url: URL_PLATAFORMA };
    try {
      await transporte.sendMail({
        from: { name: "Zapien", address: process.env.SMTP_USER! },
        to: c.email,
        subject: c.asunto,
        text: versionTexto(datos),
        html: versionHtml(datos),
      });
      resultado = { enviado_at: new Date().toISOString(), error: null };
    } catch (e) {
      resultado = { error: (e instanceof Error ? e.message : String(e)).slice(0, 300) };
    }
    await supabase.from("correos").update(resultado).eq("id", c.id);
  }
}
