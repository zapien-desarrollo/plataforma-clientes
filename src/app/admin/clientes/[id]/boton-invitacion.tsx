"use client";

import { useActionState } from "react";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import type { EstadoCliente } from "../acciones";

export function BotonInvitacion({
  accion,
  reenviar,
}: {
  accion: (prev: EstadoCliente) => Promise<EstadoCliente>;
  reenviar: boolean;
}) {
  const [estado, enviar] = useActionState(accion, null);
  return (
    <form action={enviar} className="flex flex-col items-end gap-2">
      <BotonEnviar variant="ghost" size="sm" pendiente="Enviando…">
        {reenviar ? "Reenviar invitación" : "Mandar invitación"}
      </BotonEnviar>
      {estado?.error && <p className="max-w-xs text-right text-[0.82rem] font-medium text-danger">{estado.error}</p>}
      {estado?.ok && <p className="max-w-xs text-right text-[0.82rem] text-muted">{estado.ok}</p>}
    </form>
  );
}
