"use client";

import { useActionState } from "react";
import type { EstadoNovedad } from "@/app/(cliente)/novedades/acciones";
import { BotonEnviar } from "@/components/ui/boton-enviar";

/** "Entendido" / "Marcar todas como leídas". */
export function BotonLeida({ accion, texto }: { accion: () => Promise<EstadoNovedad>; texto: string }) {
  const [estado, enviar] = useActionState(accion, null);
  return (
    <form action={enviar} className="flex flex-wrap items-center gap-3">
      <BotonEnviar variant="ghost" size="sm" pendiente="Guardando…">
        {texto}
      </BotonEnviar>
      {estado?.error && (
        <p role="alert" className="text-[0.85rem] font-medium text-danger">
          {estado.error}
        </p>
      )}
    </form>
  );
}
