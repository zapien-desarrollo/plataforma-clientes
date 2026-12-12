"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Field, Input } from "@/components/ui/field";
import { pedirRecuperacion } from "../acciones";

export function FormRecuperar() {
  const [estado, accion] = useActionState(pedirRecuperacion, null);

  if (estado?.ok) {
    return (
      <div className="flex flex-col gap-5">
        <Aviso tono="ok">{estado.ok}</Aviso>
        <Link href="/ingresar" className="self-start text-[0.9rem] font-medium text-gold-text underline underline-offset-4">
          Volver a ingresar
        </Link>
      </div>
    );
  }

  return (
    <form action={accion} className="flex flex-col gap-5">
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      <Field label="Mail" required>
        {(p) => (
          <Input {...p} name="email" type="email" autoComplete="email" defaultValue={estado?.email} autoFocus />
        )}
      </Field>
      <BotonEnviar block pendiente="Enviando…">
        Enviar enlace
      </BotonEnviar>
      <Link href="/ingresar" className="self-start text-[0.9rem] font-medium text-gold-text underline underline-offset-4">
        Volver a ingresar
      </Link>
    </form>
  );
}
