import "server-only";
import nodemailer from "nodemailer";
import { createAdminClient } from "@/lib/supabase/admin";
import { URL_PLATAFORMA } from "@/lib/urls";

type Correo = { nombre: string; nombre_tienda: string; asunto: string; texto: string };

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
    try {
      await transporte.sendMail({
        from: { name: "Zapien", address: process.env.SMTP_USER! },
        to: c.email,
        subject: c.asunto,
        text: versionTexto(c),
        html: versionHtml(c),
      });
      resultado = { enviado_at: new Date().toISOString(), error: null };
    } catch (e) {
      resultado = { error: (e instanceof Error ? e.message : String(e)).slice(0, 300) };
    }
    await supabase.from("correos").update(resultado).eq("id", c.id);
  }
}

const PIE = "Te escribimos porque estamos trabajando en tu tienda. Si tenés una duda, escribinos en Soporte, dentro de la plataforma.";

function versionTexto(c: Correo) {
  return [`Hola, ${c.nombre}.`, c.asunto, c.texto, `Ver el avance de ${c.nombre_tienda}: ${URL_PLATAFORMA}`, PIE].filter(Boolean).join("\n\n");
}

const escapar = (s: string) =>
  s.replace(/[&<>"']/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x]!);

/** Misma plantilla que los mails del login (supabase/plantillas/). En un mail los colores van escritos. */
function versionHtml(c: Correo) {
  const texto = escapar(c.texto).replace(/\r?\n/g, "<br>");
  return `<!doctype html>
<html lang="es"><body style="margin:0;">
<div style="background:#F7F5F0;padding:32px 16px;font-family:Inter,Arial,sans-serif;color:#14161A;">
  <div style="max-width:480px;margin:0 auto;background:#FFFFFF;border:1px solid #E2DED5;border-radius:2px;padding:32px;">
    <p style="margin:0 0 24px;font-family:Montserrat,Arial,sans-serif;font-weight:700;letter-spacing:0.28em;font-size:14px;">ZAPIEN</p>
    <p style="margin:0 0 6px;font-size:14px;color:#7A5C14;">${escapar(c.nombre_tienda)}</p>
    <h1 style="margin:0 0 12px;font-family:Montserrat,Arial,sans-serif;font-size:22px;line-height:1.3;">${escapar(c.asunto)}</h1>
    <p style="margin:0 0 24px;line-height:1.6;color:#5B5F66;">Hola, ${escapar(c.nombre)}.${texto ? ` ${texto}` : ""}</p>
    <a href="${URL_PLATAFORMA}" style="display:inline-block;background:#C9A24A;color:#14161A;font-weight:600;text-decoration:none;padding:14px 26px;border-radius:2px;">Ver el avance de mi tienda</a>
    <p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#5B5F66;">${PIE}</p>
  </div>
</div>
</body></html>`;
}
