"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Field, Input } from "@/components/ui/field";
import { guardarContrasena } from "./acciones";

export function FormContrasena() {
  const bienvenida = useSearchParams().get("bienvenida") === "1";
  const [estado, accion] = useActionState(guardarContrasena, null);

  return (
    <>
      <header className="flex flex-col gap-3">
        <Eyebrow>{bienvenida ? "Bienvenida" : "Tu cuenta"}</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">
          {bienvenida ? "Elegí tu contraseña" : "Elegí una contraseña nueva"}
        </h1>
        {bienvenida && <p className="text-muted">Con tu mail y esta contraseña vas a entrar a la plataforma.</p>}
      </header>
      <form action={accion} className="flex flex-col gap-5">
        {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
        <Field label="Contraseña" required hint="Al menos 8 caracteres.">
          {(p) => <Input {...p} name="password" type="password" autoComplete="new-password" minLength={8} autoFocus />}
        </Field>
        <Field label="Repetí la contraseña" required>
          {(p) => <Input {...p} name="confirmacion" type="password" autoComplete="new-password" minLength={8} />}
        </Field>
        <BotonEnviar block pendiente="Guardando…">
          Guardar contraseña
        </BotonEnviar>
        {!bienvenida && (
          <Link href="/" className="self-start text-[0.9rem] font-medium text-gold-text underline underline-offset-4">
            Volver sin cambiarla
          </Link>
        )}
      </form>
    </>
  );
}
