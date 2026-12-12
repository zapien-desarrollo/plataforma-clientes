"use client";

import { useActionState } from "react";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import type { EstadoAccion } from "./acciones";

/** "Ya subí las fotos" / "Ya lo hice": marca el pendiente como hecho. */
export function BotonHecho({ accion, texto }: { accion: () => Promise<EstadoAccion>; texto: string }) {
  const [estado, enviar] = useActionState(accion, null);
  return (
    <form action={enviar} className="flex flex-col gap-2">
      <BotonEnviar variant="dark" size="sm" pendiente="Guardando…" className="self-start">
        {texto}
      </BotonEnviar>
      {estado?.error && <p className="text-[0.85rem] font-medium text-danger">{estado.error}</p>}
    </form>
  );
}
