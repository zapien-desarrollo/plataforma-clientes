"use client";

import { useRef } from "react";
import { Select } from "@/components/ui/field";
import { ESTADO_PEDIDO_TEXTO, type EstadoPedido } from "@/components/chat/tipos";
import { cambiarEstadoPedido } from "./acciones";

/** Cambia el estado del pedido apenas se elige otro. */
export function SelectorEstado({ id, estado }: { id: string; estado: EstadoPedido }) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={cambiarEstadoPedido.bind(null, id)}>
      <Select
        name="estado"
        defaultValue={estado}
        aria-label="Estado del pedido"
        onChange={() => form.current?.requestSubmit()}
        className="w-auto py-1.5 pr-8 pl-2.5 text-[0.85rem]"
      >
        {Object.entries(ESTADO_PEDIDO_TEXTO).map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </Select>
    </form>
  );
}
