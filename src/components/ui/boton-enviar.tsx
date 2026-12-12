"use client";

import { useFormStatus } from "react-dom";
import { Button } from "./button";
import type { ComponentProps } from "react";

/**
 * Botón de envío que se deshabilita mientras el formulario se procesa. Si el formulario
 * tiene varios botones con name/value, solo el que se tocó cambia su texto.
 */
export function BotonEnviar({
  children,
  pendiente,
  ...props
}: ComponentProps<typeof Button> & { pendiente: string }) {
  const { pending, data } = useFormStatus();
  const esEste = !props.name || data?.get(String(props.name)) === String(props.value);
  return (
    <Button type="submit" disabled={pending} aria-disabled={pending} {...props}>
      {pending && esEste ? pendiente : children}
    </Button>
  );
}
