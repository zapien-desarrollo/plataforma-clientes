"use client";

import { useSyncExternalStore } from "react";
import { HORARIO_TEXTO, enHorario } from "@/lib/horario";

const suscribir = (cambio: () => void) => {
  const id = setInterval(cambio, 60_000);
  return () => clearInterval(id);
};

/** Solo aviso: el chat funciona siempre. Se calcula en el navegador, con la hora de Argentina. */
export function AvisoHorario() {
  const abierto = useSyncExternalStore(suscribir, () => enHorario(), () => null);
  if (abierto === null) return <p className="text-[0.88rem] text-muted">Atendemos {HORARIO_TEXTO}.</p>;
  return (
    <p className="flex items-baseline gap-2 text-[0.88rem] text-muted">
      <span aria-hidden className={abierto ? "size-2 shrink-0 rounded-brand bg-gold" : "size-2 shrink-0 rounded-brand bg-line-strong"} />
      {abierto
        ? `Estamos atendiendo. Atendemos ${HORARIO_TEXTO}.`
        : `Ahora estamos fuera de horario: te respondemos el próximo día hábil. Atendemos ${HORARIO_TEXTO}.`}
    </p>
  );
}
