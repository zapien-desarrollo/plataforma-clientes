"use client";

import { useActionState, useState } from "react";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { PLATAFORMA_TEXTO } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";
import { SECCIONES_NOVEDAD } from "@/lib/enlaces-novedad";
import type { EstadoFormNovedad } from "./acciones";

type Novedad = Database["public"]["Tables"]["novedades"]["Row"];
export type NovedadInicial = Partial<Pick<Novedad, "titulo" | "texto" | "enlace" | "planes" | "plataformas" | "publicada_at">>;

export function FormNovedad({
  accion,
  planes,
  tutoriales,
  novedad,
}: {
  accion: (prev: EstadoFormNovedad, fd: FormData) => Promise<EstadoFormNovedad>;
  planes: { id: string; nombre: string }[];
  tutoriales: { id: string; titulo: string }[];
  novedad?: NovedadInicial;
}) {
  const [estado, enviar] = useActionState(accion, null);
  const v = estado?.valores;
  const err = (c: string) => estado?.errores?.[c];
  const externo = Boolean(novedad?.enlace?.startsWith("https://"));
  // El select no va controlado: React lo vacía al volver de la acción con un error.
  const [destino, setDestino] = useState(externo ? "link" : (novedad?.enlace ?? ""));
  const publicada = Boolean(novedad?.publicada_at);
  const planesMarcados = estado?.planes ?? novedad?.planes ?? [];
  const plataformas = estado?.plataformas ?? novedad?.plataformas ?? [];

  return (
    <form action={enviar} className="flex flex-col gap-5">
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      <Field label="Título" required error={err("titulo")} hint="Qué hay de nuevo: “Nuevo video: cómo cargar un producto”.">
        {(p) => <Input {...p} name="titulo" defaultValue={v?.titulo ?? novedad?.titulo} maxLength={150} />}
      </Field>
      <Field label="Texto" hint="Una o dos líneas: para qué le sirve.">
        {(p) => <Textarea {...p} name="texto" defaultValue={v?.texto ?? novedad?.texto ?? ""} maxLength={1000} />}
      </Field>
      <Field label="Botón" error={err("destino")} hint="A dónde lleva al cliente. El texto del botón se pone solo.">
        {(p) => (
          <Select {...p} name="destino" key={v?.destino} defaultValue={destino} onChange={(e) => setDestino(e.target.value)}>
            <option value="">Sin botón</option>
            {tutoriales.length > 0 && (
              <optgroup label="Un tutorial">
                {tutoriales.map((t) => (
                  <option key={t.id} value={`/tutoriales/${t.id}`}>
                    {t.titulo}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Una sección">
              {Object.entries(SECCIONES_NOVEDAD).map(([ruta, s]) => (
                <option key={ruta} value={ruta}>
                  {s.opcion}
                </option>
              ))}
            </optgroup>
            <option value="link">Otro link</option>
          </Select>
        )}
      </Field>
      {destino === "link" && (
        <Field label="Link" required error={err("link")}>
          {(p) => <Input {...p} name="link" type="url" placeholder="https://…" defaultValue={v?.link || (externo ? novedad?.enlace ?? "" : "")} />}
        </Field>
      )}
      <Casillas
        titulo="Planes"
        name="planes"
        opciones={planes.map((p) => [p.id, p.nombre])}
        marcadas={planesMarcados}
        ayuda="Marcá los planes que la reciben. Sin marcar ninguno, la reciben todos."
        error={err("planes")}
      />
      <Casillas
        titulo="Plataformas"
        name="plataformas"
        opciones={Object.entries(PLATAFORMA_TEXTO)}
        marcadas={plataformas}
        ayuda="Sin marcar ninguna, la reciben todas."
        error={err("plataformas")}
      />
      {publicada && (
        <Checkbox
          name="avisar"
          label="Volver a avisar"
          hint="Les aparece de nuevo como nueva, también a quienes ya la leyeron. Sin marcar, solo se corrige."
          defaultChecked={v?.avisar === "on"}
        />
      )}
      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
        {publicada ? (
          <BotonEnviar name="intencion" value="guardar" pendiente="Guardando…">
            Guardar cambios
          </BotonEnviar>
        ) : (
          <>
            <BotonEnviar name="intencion" value="publicar" pendiente="Publicando…">
              Publicar novedad
            </BotonEnviar>
            <BotonEnviar name="intencion" value="guardar" variant="ghost" pendiente="Guardando…">
              Guardar borrador
            </BotonEnviar>
          </>
        )}
      </div>
    </form>
  );
}

/** Grupo de casillas con su ayuda o error. */
function Casillas({
  titulo,
  name,
  opciones,
  marcadas,
  ayuda,
  error,
}: {
  titulo: string;
  name: string;
  opciones: [string, string][];
  marcadas: string[];
  ayuda: string;
  error?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2" key={marcadas.join()}>
      <legend className="mb-2 text-[0.88rem] font-medium">{titulo}</legend>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {opciones.map(([id, texto]) => (
          <Checkbox key={id} name={name} value={id} label={texto} defaultChecked={marcadas.includes(id)} />
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-[0.82rem] font-medium text-danger">
          {error}
        </p>
      ) : (
        <p className="text-[0.82rem] text-muted">{ayuda}</p>
      )}
    </fieldset>
  );
}
