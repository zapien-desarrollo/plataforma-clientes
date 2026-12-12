"use client";

import { useActionState, useState } from "react";
import { VideoYoutube } from "@/components/cliente/video-youtube";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { PLATAFORMA_TEXTO } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";
import { idDeYoutube } from "@/lib/youtube";
import type { EstadoTutorial } from "./acciones";

type Tutorial = Database["public"]["Tables"]["tutoriales"]["Row"];

export function FormTutorial({
  accion,
  planes,
  tutorial,
}: {
  accion: (prev: EstadoTutorial, fd: FormData) => Promise<EstadoTutorial>;
  planes: { id: string; nombre: string }[];
  tutorial?: Tutorial;
}) {
  const [estado, enviar] = useActionState(accion, null);
  const v = estado?.valores;
  const [link, setLink] = useState(v?.youtube ?? (tutorial ? `https://youtu.be/${tutorial.youtube_id}` : ""));
  const vistaPrevia = idDeYoutube(link);
  const err = (c: string) => estado?.errores?.[c];

  return (
    <form action={enviar} className="flex flex-col gap-5">
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      <Field label="Título" required error={err("titulo")} hint="Lo que el cliente va a hacer: “Cómo cargar un producto”.">
        {(p) => <Input {...p} name="titulo" defaultValue={v?.titulo ?? tutorial?.titulo} maxLength={150} />}
      </Field>
      <Field
        label="Link de YouTube"
        required
        error={err("youtube")}
        hint="Subilo como “No listado” en el canal de Zapien y pegá el link."
      >
        {(p) => <Input {...p} name="youtube" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/…" />}
      </Field>
      {vistaPrevia && (
        <div className="max-w-md">
          <VideoYoutube id={vistaPrevia} titulo="Vista previa del video" />
        </div>
      )}
      <Field label="Descripción" hint="Una o dos líneas: qué aprende y cuándo le sirve.">
        {(p) => <Textarea {...p} name="descripcion" defaultValue={v?.descripcion ?? tutorial?.descripcion ?? ""} className="min-h-20" />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Plan mínimo" required error={err("plan_minimo")} hint="Los de planes inferiores lo ven con candado.">
          {(p) => (
            <Select {...p} name="plan_minimo" defaultValue={v?.plan_minimo ?? tutorial?.plan_minimo ?? "tienda"}>
              {planes.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.nombre}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Orden" hint="Los de número más bajo van primero.">
          {(p) => <Input {...p} name="orden" type="number" step={10} defaultValue={v?.orden ?? tutorial?.orden ?? 100} />}
        </Field>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[0.88rem] font-medium">Plataformas</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {Object.entries(PLATAFORMA_TEXTO).map(([id, texto]) => (
            <Checkbox key={id} name="plataformas" value={id} label={texto} defaultChecked={Boolean(tutorial?.plataformas?.includes(id as never))} />
          ))}
        </div>
        <p className="text-[0.82rem] text-muted">Sin marcar ninguna, lo ven todas. A los de otra plataforma no les aparece.</p>
      </fieldset>
      <Checkbox
        name="publicado"
        label="Publicado"
        hint="Mientras no esté publicado, los clientes no lo ven."
        defaultChecked={v ? v.publicado === "on" : (tutorial?.publicado ?? true)}
      />
      <div className="border-t border-line pt-6">
        <BotonEnviar pendiente="Guardando…">{tutorial ? "Guardar tutorial" : "Agregar tutorial"}</BotonEnviar>
      </div>
    </form>
  );
}
