import { Badge } from "@/components/ui/badge";
import { ETAPA_TEXTO } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";
import { fechaHoraAr } from "@/lib/horario";
import { BotonReintentar } from "./boton-reintentar";
import { reintentarCorreo } from "./acciones";

type Correo = Database["public"]["Tables"]["correos"]["Row"];

/** Los correos de avance de un cliente: cuáles salieron, cuáles están programados y cuáles fallaron. */
export function AvisosAvance({ correos }: { correos: Correo[] }) {
  if (!correos.length) return <p className="text-muted">Todavía no le avisamos ningún avance. Se avisa al pasar la tienda a la etapa siguiente.</p>;
  return (
    <ul className="flex flex-col divide-y divide-line rounded-brand border border-line bg-surface">
      {correos.map((c) => {
        const e = estado(c);
        return (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="font-medium break-words">{c.asunto}</span>
              <span className="text-[0.82rem] break-words text-muted">
                {ETAPA_TEXTO[c.etapa]} · {e.detalle}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {e.texto === "No salió" && <BotonReintentar accion={reintentarCorreo.bind(null, c.id)} />}
              <Badge tone={e.tono}>{e.texto}</Badge>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function estado(c: Correo): { texto: string; tono: "neutral" | "gold" | "dark" | "danger"; detalle: string } {
  if (c.enviado_at) return { texto: "Enviado", tono: "dark", detalle: `Correo enviado el ${fechaHoraAr(c.enviado_at)}` };
  if (c.cancelado_at) return { texto: "Cancelado", tono: "neutral", detalle: "La etapa cambió antes de que saliera" };
  if (c.error) return { texto: "No salió", tono: "danger", detalle: c.error };
  return { texto: "Programado", tono: "gold", detalle: `Sale el ${fechaHoraAr(c.enviar_at)}` };
}
