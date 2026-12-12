"use client";

import { useActionState } from "react";
import { Badge } from "@/components/ui/badge";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import type { Database } from "@/lib/database.types";
import {
  borrarPendiente,
  cambiarEstadoPendiente,
  crearPendiente,
  editarPendiente,
  type EstadoPendiente,
} from "./acciones";

type Tipo = Database["public"]["Enums"]["tipo_pendiente"];
export type PendienteAdmin = {
  id: string;
  tipo: Tipo;
  titulo: string;
  descripcion: string | null;
  tutorial_id: string | null;
  estado: Database["public"]["Enums"]["estado_pendiente"];
  completado_at: string | null;
};
type Tutorial = { id: string; titulo: string };

const TIPO_TEXTO: Record<Tipo, string> = {
  formulario: "Formulario",
  fotos_drive: "Fotos en Drive",
  acceso_colaborador: "Acceso como colaborador",
  otro: "Otro",
};

const enlace = "cursor-pointer text-[0.85rem] font-medium text-gold-text underline underline-offset-4";

function Mensaje({ estado }: { estado: EstadoPendiente }) {
  if (estado?.error) return <p className="text-[0.85rem] font-medium text-danger">{estado.error}</p>;
  if (estado?.ok) return <p className="text-[0.85rem] text-muted">{estado.ok}</p>;
  return null;
}

function CamposPendiente({ p, tutoriales }: { p?: PendienteAdmin; tutoriales: Tutorial[] }) {
  return (
    <>
      <Field label="Título" required hint="Lo que ve el cliente. Empezá con lo que tiene que hacer: “Agregá a Zapien…”.">
        {(props) => <Input {...props} name="titulo" defaultValue={p?.titulo} maxLength={200} />}
      </Field>
      <Field label="Descripción">
        {(props) => <Textarea {...props} name="descripcion" defaultValue={p?.descripcion ?? ""} className="min-h-20" />}
      </Field>
      <Field label="Tutorial" hint={tutoriales.length ? "Se muestra como “Ver cómo se hace”." : "Todavía no hay tutoriales cargados."}>
        {(props) => (
          <Select {...props} name="tutorial_id" defaultValue={p?.tutorial_id ?? ""}>
            <option value="">Sin tutorial</option>
            {tutoriales.map((t) => (
              <option key={t.id} value={t.id}>
                {t.titulo}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </>
  );
}

function Fila({ p, tutoriales }: { p: PendienteAdmin; tutoriales: Tutorial[] }) {
  const [estadoEdicion, editar] = useActionState(editarPendiente.bind(null, p.id), null);
  const [estadoCambio, cambiar] = useActionState(cambiarEstadoPendiente.bind(null, p.id, p.estado === "pendiente"), null);
  const [estadoBorrado, borrar] = useActionState(borrarPendiente.bind(null, p.id), null);
  const hecho = p.estado === "completado";

  return (
    <li className="flex flex-col gap-3 px-5 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className={hecho ? "text-muted line-through" : "font-medium"}>{p.titulo}</span>
          <span className="text-[0.8rem] text-muted">{TIPO_TEXTO[p.tipo]}</span>
        </div>
        <Badge tone={hecho ? "dark" : "gold"}>{hecho ? "Hecho" : "Pendiente"}</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <form action={cambiar}>
          <button type="submit" className={enlace}>
            {hecho ? "Volver a pendiente" : "Marcar como hecho"}
          </button>
        </form>
        <details className="group">
          <summary className={enlace}>Editar</summary>
          <form action={editar} className="mt-4 flex flex-col gap-4">
            <CamposPendiente p={p} tutoriales={tutoriales} />
            <BotonEnviar size="sm" variant="dark" pendiente="Guardando…" className="self-start">
              Guardar pendiente
            </BotonEnviar>
            <Mensaje estado={estadoEdicion} />
          </form>
        </details>
        <form
          action={borrar}
          onSubmit={(e) => {
            if (!confirm(`¿Borrar el pendiente “${p.titulo}”? El cliente deja de verlo.`)) e.preventDefault();
          }}
        >
          <button type="submit" className="cursor-pointer text-[0.85rem] font-medium text-danger underline underline-offset-4">
            Borrar
          </button>
        </form>
      </div>
      <Mensaje estado={estadoCambio ?? estadoBorrado} />
    </li>
  );
}

export function PendientesCliente({
  clienteId,
  pendientes,
  tutoriales,
}: {
  clienteId: string;
  pendientes: PendienteAdmin[];
  tutoriales: Tutorial[];
}) {
  const [estado, crear] = useActionState(crearPendiente.bind(null, clienteId), null);

  return (
    <div className="flex flex-col gap-4">
      {pendientes.length ? (
        <ul className="flex flex-col divide-y divide-line rounded-brand border border-line bg-surface">
          {pendientes.map((p) => (
            <Fila key={`${p.id}-${p.estado}-${p.titulo}`} p={p} tutoriales={tutoriales} />
          ))}
        </ul>
      ) : (
        <p className="text-muted">No tiene pendientes.</p>
      )}

      <details className="rounded-brand border border-line bg-surface px-5 py-4">
        <summary className={enlace}>Agregar un pendiente</summary>
        <form action={crear} className="mt-4 flex flex-col gap-4">
          <Field label="Tipo" required>
            {(props) => (
              <Select {...props} name="tipo" defaultValue="acceso_colaborador">
                {Object.entries(TIPO_TEXTO).map(([id, texto]) => (
                  <option key={id} value={id}>
                    {texto}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <CamposPendiente tutoriales={tutoriales} />
          <BotonEnviar size="sm" variant="dark" pendiente="Agregando…" className="self-start">
            Agregar pendiente
          </BotonEnviar>
          <Mensaje estado={estado} />
        </form>
      </details>
    </div>
  );
}
