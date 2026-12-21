"use client";

import { useActionState } from "react";
import { borrarNovedad, despublicarNovedad } from "../acciones";

/** Pasar a borrador (si está publicada) o borrar. */
export function SacarNovedad({ id, titulo, publicada }: { id: string; titulo: string; publicada: boolean }) {
  const [estadoBorrador, despublicar] = useActionState(despublicarNovedad.bind(null, id), null);
  const [estadoBorrar, borrar] = useActionState(borrarNovedad.bind(null, id), null);
  const error = estadoBorrador?.error ?? estadoBorrar?.error;
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-6">
      {publicada && (
        <>
          <p className="text-[0.88rem] text-muted">Si la pasás a borrador, los clientes dejan de verla. Al publicarla de nuevo, se les vuelve a avisar.</p>
          <form action={despublicar}>
            <button type="submit" className="cursor-pointer text-[0.9rem] font-medium text-gold-text underline underline-offset-4">
              Pasar a borrador
            </button>
          </form>
        </>
      )}
      <form
        action={borrar}
        onSubmit={(e) => {
          if (!confirm(`¿Borrar “${titulo}”?${publicada ? " Los clientes dejan de verla." : ""}`)) e.preventDefault();
        }}
      >
        <button type="submit" className="cursor-pointer text-[0.9rem] font-medium text-danger underline underline-offset-4">
          Borrar novedad
        </button>
      </form>
      {error && (
        <p role="alert" className="text-[0.85rem] font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
