"use client";

import { useFormStatus } from "react-dom";
import { Button } from "./button";
import type { ComponentProps } from "react";

/** Botón de envío que se deshabilita y cambia el texto mientras el formulario se procesa. */
export function BotonEnviar({
  children,
  pendiente,
  ...props
}: ComponentProps<typeof Button> & { pendiente: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-disabled={pending} {...props}>
      {pending ? pendiente : children}
    </Button>
  );
}
