import { ETAPA_TEXTO, ETAPAS } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";

type Etapa = Database["public"]["Enums"]["etapa"];
type Correo = { nombre: string; nombre_tienda: string; asunto: string; texto: string; etapa?: Etapa; url: string };

const PIE = "Te escribimos porque estamos trabajando en tu tienda. Si tenés una duda, escribinos en Soporte, dentro de la plataforma.";

export function versionTexto(c: Correo) {
  return [`Hola, ${c.nombre}.`, c.asunto, progreso(c.etapa)?.texto, c.texto, `Ver el avance de ${c.nombre_tienda}: ${c.url}`, PIE].filter(Boolean).join("\n\n");
}

const escapar = (s: string) =>
  s.replace(/[&<>"']/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x]!);

/** "Etapa 2 de 5: Diseño", igual que la barra de Inicio (components/cliente/barra-etapas.tsx). */
function progreso(etapa: Etapa | undefined) {
  if (!etapa) return null;
  const n = ETAPAS.indexOf(etapa) + 1;
  return { n, texto: `Etapa ${n} de ${ETAPAS.length}: ${ETAPA_TEXTO[etapa]}` };
}

/** La barra va en una tabla: es lo que muestran bien todos los programas de mail. */
function barra(etapa: Etapa | undefined) {
  const p = progreso(etapa);
  if (!p) return "";
  const tramos = ETAPAS.map((_, i) => `<td height="6" bgcolor="${i < p.n ? "#C9A24A" : "#E2DED5"}" style="height:6px;font-size:0;line-height:0;">&nbsp;</td>`);
  return `    <table role="presentation" aria-hidden="true" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;table-layout:fixed;">
      <tr>${tramos.join('<td width="6" style="width:6px;font-size:0;line-height:0;">&nbsp;</td>')}</tr>
    </table>
    <p style="margin:0 0 20px;font-size:14px;font-weight:600;color:#14161A;">${p.texto}</p>`;
}

/** Misma plantilla que los mails del login (supabase/plantillas/). En un mail los colores van escritos. */
export function versionHtml(c: Correo) {
  const texto = escapar(c.texto).replace(/\r?\n/g, "<br>");
  return `<!doctype html>
<html lang="es"><body style="margin:0;">
<div style="background:#F7F5F0;padding:32px 16px;font-family:Inter,Arial,sans-serif;color:#14161A;">
  <div style="max-width:480px;margin:0 auto;background:#FFFFFF;border:1px solid #E2DED5;border-radius:2px;padding:32px;">
    <p style="margin:0 0 24px;font-family:Montserrat,Arial,sans-serif;font-weight:700;letter-spacing:0.28em;font-size:14px;">ZAPIEN</p>
    <p style="margin:0 0 6px;font-size:14px;color:#7A5C14;">${escapar(c.nombre_tienda)}</p>
    <h1 style="margin:0 0 12px;font-family:Montserrat,Arial,sans-serif;font-size:22px;line-height:1.3;">${escapar(c.asunto)}</h1>
${barra(c.etapa)}
    <p style="margin:0 0 24px;line-height:1.6;color:#5B5F66;">Hola, ${escapar(c.nombre)}.${texto ? ` ${texto}` : ""}</p>
    <a href="${c.url}" style="display:inline-block;background:#C9A24A;color:#14161A;font-weight:600;text-decoration:none;padding:14px 26px;border-radius:2px;">Ver el avance de mi tienda</a>
    <p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#5B5F66;">${PIE}</p>
  </div>
</div>
</body></html>`;
}
