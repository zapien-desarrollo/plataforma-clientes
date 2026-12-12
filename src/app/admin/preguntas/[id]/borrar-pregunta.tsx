"use client";

import { useActionState } from "react";
import { borrarPregunta } from "../acciones";

export function BorrarPregunta({ id, texto, respuestas }: { id: string; texto: string; respuestas: number }) {
  const [estado, borrar] = useActionState(borrarPregunta.bind(null, id), null);
  const perdidas =
    respuestas === 0
      ? "Ningún cliente la respondió todavía."
      : respuestas === 1
        ? "Se borra también la respuesta de 1 cliente, y no se puede recuperar."
        : `Se borran también las respuestas de ${respuestas} clientes, y no se pueden recuperar.`;
  return (
    <form
      action={borrar}
      onSubmit={(e) => {
        if (!confirm(`¿Borrar “${texto}”?\n\n${perdidas}`)) e.preventDefault();
      }}
      className="flex flex-col gap-2 border-t border-line pt-6"
    >
      <p className="text-[0.88rem] text-muted">
        {respuestas > 0
          ? `${respuestas === 1 ? "1 cliente ya la respondió" : `${respuestas} clientes ya la respondieron`}. Si no la querés más en el formulario, mejor desmarcá “Activa”: deja de aparecer y las respuestas se guardan.`
          : "Ningún cliente la respondió todavía. Si solo querés ocultarla por un tiempo, desmarcá “Activa”."}
      </p>
      <button type="submit" className="cursor-pointer self-start text-[0.9rem] font-medium text-danger underline underline-offset-4">
        Borrar pregunta
      </button>
      {estado?.error && <p className="text-[0.85rem] font-medium text-danger">{estado.error}</p>}
    </form>
  );
}
