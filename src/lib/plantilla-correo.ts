import { ETAPAS } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";

type Etapa = Database["public"]["Enums"]["etapa"];
type Correo = { nombre: string; nombre_tienda: string; asunto: string; texto: string; etapa?: Etapa; url: string };

const PIE = "Te escribimos porque estamos trabajando en tu tienda. Si tenés una duda, escribinos en Soporte, dentro de la plataforma.";

export function versionTexto(c: Correo) {
  return [`Hola, ${c.nombre}.`, c.asunto, progreso(c.etapa), c.texto, `Ver el avance de ${c.nombre_tienda}: ${c.url}`, PIE].filter(Boolean).join("\n\n");
}

const escapar = (s: string) =>
  s.replace(/[&<>"']/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x]!);

/** "Etapa 2/5". */
const progreso = (etapa: Etapa | undefined) => (etapa ? `Etapa ${ETAPAS.indexOf(etapa) + 1}/${ETAPAS.length}` : null);

/** Misma plantilla que los mails del login (supabase/plantillas/). En un mail los colores van escritos. */
export function versionHtml(c: Correo) {
  const texto = escapar(c.texto).replace(/\r?\n/g, "<br>");
  return `<!doctype html>
<html lang="es"><body style="margin:0;">
<div style="background:#F7F5F0;padding:32px 16px;font-family:Inter,Arial,sans-serif;color:#14161A;">
  <div style="max-width:480px;margin:0 auto;background:#FFFFFF;border:1px solid #E2DED5;border-radius:2px;padding:32px;">
    <p style="margin:0 0 24px;font-family:Montserrat,Arial,sans-serif;font-weight:700;letter-spacing:0.28em;font-size:14px;">ZAPIEN</p>
    <p style="margin:0 0 6px;font-size:14px;color:#7A5C14;">${[escapar(c.nombre_tienda), progreso(c.etapa)].filter(Boolean).join(" · ")}</p>
    <h1 style="margin:0 0 12px;font-family:Montserrat,Arial,sans-serif;font-size:22px;line-height:1.3;">${escapar(c.asunto)}</h1>
    <p style="margin:0 0 24px;line-height:1.6;color:#5B5F66;">Hola, ${escapar(c.nombre)}.${texto ? ` ${texto}` : ""}</p>
    <a href="${c.url}" style="display:inline-block;background:#C9A24A;color:#14161A;font-weight:600;text-decoration:none;padding:14px 26px;border-radius:2px;">Ver el avance de mi tienda</a>
    <p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#5B5F66;">${PIE}</p>
  </div>
</div>
</body></html>`;
}
