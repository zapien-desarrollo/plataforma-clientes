"use client";

import { useActionState } from "react";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import type { Pregunta } from "@/lib/formulario";
import { guardarFormulario } from "../acciones";

const AUTOCOMPLETE: Partial<Record<Pregunta["tipo"], string>> = { email: "email", telefono: "tel" };

export function FormDatos({
  preguntas,
  respuestas,
  enviado,
}: {
  preguntas: Pregunta[];
  respuestas: Record<string, string>;
  enviado: boolean;
}) {
  const [estado, accion] = useActionState(guardarFormulario, null);
  const valor = (id: string) => estado?.valores?.[id] ?? respuestas[id] ?? "";

  return (
    <form action={accion} noValidate className="flex flex-col gap-6">
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      {estado?.ok && <Aviso tono="ok">{estado.ok}</Aviso>}

      <div key={JSON.stringify(estado?.valores ?? respuestas)} className="flex flex-col gap-5">
        {preguntas.map((p) => (
          <Field key={p.id} label={p.texto} hint={p.ayuda ?? undefined} required={p.obligatoria} error={estado?.errores?.[p.id]}>
            {(props) => {
              const comun = { ...props, required: undefined, name: `p_${p.id}`, defaultValue: valor(p.id) };
              switch (p.tipo) {
                case "texto_largo":
                  return <Textarea {...comun} maxLength={5000} />;
                case "opcion":
                  return (
                    <Select {...comun}>
                      <option value="">Elegí una opción</option>
                      {p.opciones?.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </Select>
                  );
                case "numero":
                  return <Input {...comun} inputMode="numeric" maxLength={50} />;
                default:
                  return (
                    <Input
                      {...comun}
                      type={p.tipo === "email" ? "email" : p.tipo === "telefono" ? "tel" : "text"}
                      autoComplete={AUTOCOMPLETE[p.tipo] ?? "off"}
                      maxLength={500}
                    />
                  );
              }
            }}
          </Field>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        {enviado ? (
          <BotonEnviar name="intencion" value="guardar" pendiente="Guardando…">
            Guardar cambios
          </BotonEnviar>
        ) : (
          <>
            <BotonEnviar name="intencion" value="enviar" pendiente="Enviando…">
              Enviar mis datos
            </BotonEnviar>
            <BotonEnviar name="intencion" value="guardar" variant="ghost" pendiente="Guardando…">
              Guardar y seguir después
            </BotonEnviar>
          </>
        )}
      </div>
    </form>
  );
}
