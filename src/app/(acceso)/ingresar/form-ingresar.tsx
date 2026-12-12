"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Field, Input } from "@/components/ui/field";
import { ingresar } from "../acciones";

const ERRORES_URL: Record<string, string> = {
  enlace: "El enlace venció o ya se usó. Pedí uno nuevo.",
};

export function FormIngresar() {
  const params = useSearchParams();
  const [estado, accion] = useActionState(ingresar, null);
  const errorUrl = ERRORES_URL[params.get("error") ?? ""];

  return (
    <form action={accion} className="flex flex-col gap-5">
      <input type="hidden" name="siguiente" value={params.get("siguiente") ?? "/"} />
      {(estado?.error || errorUrl) && <Aviso tono="error">{estado?.error ?? errorUrl}</Aviso>}

      <Field label="Mail" required>
        {(p) => (
          <Input {...p} name="email" type="email" autoComplete="email" defaultValue={estado?.email} autoFocus />
        )}
      </Field>
      <Field label="Contraseña" required>
        {(p) => <Input {...p} name="password" type="password" autoComplete="current-password" />}
      </Field>

      <BotonEnviar block pendiente="Ingresando…">
        Ingresar
      </BotonEnviar>
      <Link href="/recuperar" className="self-start text-[0.9rem] font-medium text-gold-text underline underline-offset-4">
        Olvidé mi contraseña
      </Link>
    </form>
  );
}
