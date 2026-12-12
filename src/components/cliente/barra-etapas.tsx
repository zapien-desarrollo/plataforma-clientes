import { ETAPAS, ETAPA_TEXTO } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";
import { cn } from "@/lib/cn";

type Etapa = Database["public"]["Enums"]["etapa"];

/** Las cinco etapas de la tienda: hechas en tinta, la actual en dorado, las que faltan en línea. */
export function BarraEtapas({ etapa }: { etapa: Etapa }) {
  const actual = ETAPAS.indexOf(etapa);
  const publicada = etapa === "publicada";

  return (
    <section aria-labelledby="titulo-etapas" className="flex flex-col gap-4">
      <h2 id="titulo-etapas" className="text-[1.05rem] font-semibold">
        Etapa de tu tienda
      </h2>
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {ETAPAS.map((e, i) => {
          const hecha = i < actual || publicada;
          const esActual = i === actual && !publicada;
          return (
            <li key={e} aria-current={esActual ? "step" : undefined} className="flex flex-col gap-2">
              <span
                aria-hidden
                className={cn("h-1.5 rounded-brand", hecha ? "bg-ink" : esActual ? "bg-gold" : "bg-line")}
              />
              <span
                className={cn(
                  "text-[0.72rem] leading-tight sm:text-[0.82rem]",
                  esActual || (publicada && i === actual) ? "font-semibold text-ink" : hecha ? "text-ink" : "text-muted",
                  // En celular los nombres van en una línea aparte, abajo de la barra.
                  "max-sm:sr-only",
                )}
              >
                {ETAPA_TEXTO[e]}
                <span className="sr-only">{hecha ? " (lista)" : esActual ? " (en curso)" : " (falta)"}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p aria-hidden className="text-[0.88rem] sm:hidden">
        <span className="text-muted">
          Etapa {actual + 1} de {ETAPAS.length}:
        </span>{" "}
        <strong className="font-semibold">{ETAPA_TEXTO[etapa]}</strong>
      </p>
    </section>
  );
}
