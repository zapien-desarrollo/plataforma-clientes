"use client";

import { useActionState } from "react";
import { borrarTutorial } from "../acciones";

export function BorrarTutorial({ id, titulo }: { id: string; titulo: string }) {
  const [estado, borrar] = useActionState(borrarTutorial.bind(null, id), null);
  return (
    <form
      action={borrar}
      onSubmit={(e) => {
        if (!confirm(`¿Borrar “${titulo}”? Los clientes dejan de verlo y los pendientes que lo usaban quedan sin video.`)) {
          e.preventDefault();
        }
      }}
      className="flex flex-col gap-2 border-t border-line pt-6"
    >
      <p className="text-[0.88rem] text-muted">Si solo querés ocultarlo por un tiempo, desmarcá “Publicado”.</p>
      <button type="submit" className="cursor-pointer self-start text-[0.9rem] font-medium text-danger underline underline-offset-4">
        Borrar tutorial
      </button>
      {estado?.error && <p className="text-[0.85rem] font-medium text-danger">{estado.error}</p>}
    </form>
  );
}
