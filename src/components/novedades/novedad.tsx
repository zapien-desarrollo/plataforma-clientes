import { abrirNovedad, marcarLeidas } from "@/app/(cliente)/novedades/acciones";
import { Badge } from "@/components/ui/badge";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { fechaAr } from "@/lib/catalogo";
import { textoDelEnlace } from "@/lib/enlaces-novedad";
import type { Novedad } from "@/lib/novedades";
import { BotonLeida } from "./boton-leida";

/** Una novedad: qué cambió, un botón para verlo (si tiene link) y "Entendido" mientras sea nueva. */
export function ItemNovedad({ novedad: n, nivel: Titulo = "h2" }: { novedad: Novedad; nivel?: "h2" | "h3" }) {
  return (
    <article className="flex flex-col gap-3 px-5 py-5">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[0.82rem] text-muted">{fechaAr(n.publicada_at)}</span>
          {n.nueva && <Badge tone="gold">Nueva</Badge>}
        </div>
        <Titulo className="font-semibold break-words">{n.titulo}</Titulo>
        {n.texto && <p className="text-[0.92rem] break-words whitespace-pre-line text-muted">{n.texto}</p>}
      </div>
      {(n.enlace || n.nueva) && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {n.enlace && (
            <form action={abrirNovedad.bind(null, n.id)}>
              <BotonEnviar variant="dark" size="sm" pendiente="Abriendo…">
                {textoDelEnlace(n.enlace)}
              </BotonEnviar>
            </form>
          )}
          {n.nueva && <BotonLeida accion={marcarLeidas.bind(null, [n.id])} texto="Entendido" />}
        </div>
      )}
    </article>
  );
}
