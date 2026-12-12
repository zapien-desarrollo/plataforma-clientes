"use client";

import { useActionState, useState } from "react";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { PLATAFORMA_TEXTO } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";
import { TIPO_PREGUNTA_TEXTO } from "@/lib/formulario";
import type { EstadoPregunta } from "./acciones";

type Pregunta = Database["public"]["Tables"]["preguntas"]["Row"];

export function FormPregunta({
  accion,
  planes,
  pregunta,
}: {
  accion: (prev: EstadoPregunta, fd: FormData) => Promise<EstadoPregunta>;
  planes: { id: string; nombre: string }[];
  pregunta?: Pregunta;
}) {
  const [estado, enviar] = useActionState(accion, null);
  const v = estado?.valores;
  const [tipo, setTipo] = useState(v?.tipo ?? pregunta?.tipo ?? "texto");
  const err = (c: string) => estado?.errores?.[c];
  const plataformasMarcadas = (id: string) => Boolean(pregunta?.plataformas?.includes(id as never));

  return (
    <form action={enviar} className="flex flex-col gap-5">
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      <Field label="Pregunta" required error={err("texto")} hint="Como la va a leer el cliente.">
        {(p) => <Input {...p} name="texto" defaultValue={v?.texto ?? pregunta?.texto} maxLength={200} />}
      </Field>
      <Field label="Ayuda" hint="Texto chico debajo del campo. Por ejemplo: “Sin guiones: 20123456789”.">
        {(p) => <Input {...p} name="ayuda" defaultValue={v?.ayuda ?? pregunta?.ayuda ?? ""} maxLength={300} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Tipo de respuesta" required error={err("tipo")}>
          {(p) => (
            <Select {...p} name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value as Pregunta["tipo"])}>
              {Object.entries(TIPO_PREGUNTA_TEXTO).map(([id, texto]) => (
                <option key={id} value={id}>
                  {texto}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Plan mínimo" required error={err("plan_minimo")} hint="La ven los clientes de este plan y de los superiores.">
          {(p) => (
            <Select {...p} name="plan_minimo" defaultValue={v?.plan_minimo ?? pregunta?.plan_minimo ?? "tienda"}>
              {planes.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.nombre}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      {tipo === "opcion" && (
        <Field label="Opciones" required error={err("opciones")} hint="Una por línea.">
          {(p) => <Textarea {...p} name="opciones" defaultValue={v?.opciones ?? pregunta?.opciones?.join("\n") ?? ""} />}
        </Field>
      )}
      <Field label="Para quién" hint="Por ejemplo, lo que solo sirve para armar una tienda de cero va en “Solo tiendas nuevas”.">
        {(p) => (
          <Select {...p} name="para" defaultValue={v?.para ?? pregunta?.tipos_trabajo?.[0] ?? "todos"}>
            <option value="todos">Todos los clientes</option>
            <option value="tienda_nueva">Solo tiendas nuevas</option>
            <option value="rediseno">Solo rediseños (ya tienen tienda)</option>
          </Select>
        )}
      </Field>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[0.88rem] font-medium">Plataformas</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {Object.entries(PLATAFORMA_TEXTO).map(([id, texto]) => (
            <Checkbox key={id} name="plataformas" value={id} label={texto} defaultChecked={plataformasMarcadas(id)} />
          ))}
        </div>
        <p className="text-[0.82rem] text-muted">Sin marcar ninguna, la ven todas.</p>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Orden" hint="Las de número más bajo van primero.">
          {(p) => <Input {...p} name="orden" type="number" step={10} defaultValue={v?.orden ?? pregunta?.orden ?? 100} />}
        </Field>
      </div>
      <Checkbox
        name="obligatoria"
        label="Obligatoria"
        hint="Sin responderla, el cliente no puede enviar el formulario."
        defaultChecked={v ? v.obligatoria === "on" : (pregunta?.obligatoria ?? true)}
      />
      {pregunta && (
        <Checkbox
          name="activa"
          label="Activa"
          hint="Si la desactivás, deja de aparecer en el formulario. Las respuestas que ya tiene se guardan."
          defaultChecked={v ? v.activa === "on" : pregunta.activa}
        />
      )}
      <div className="border-t border-line pt-6">
        <BotonEnviar pendiente="Guardando…">{pregunta ? "Guardar pregunta" : "Agregar pregunta"}</BotonEnviar>
      </div>
    </form>
  );
}
