"use client";

import { useActionState } from "react";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import type { EstadoCliente } from "./acciones";

export function BotonReintentar({ accion }: { accion: () => Promise<EstadoCliente> }) {
  const [estado, enviar] = useActionState(accion, null);
  return (
    <form action={enviar} className="flex items-center gap-3">
      {estado?.error && (
        <p role="alert" className="text-[0.85rem] font-medium text-danger">
          {estado.error}
        </p>
      )}
      <BotonEnviar variant="ghost" size="sm" pendiente="Enviando…">
        Enviar de nuevo
      </BotonEnviar>
    </form>
  );
}
