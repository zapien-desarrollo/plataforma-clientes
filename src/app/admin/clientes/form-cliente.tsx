"use client";

import { useActionState, useState } from "react";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { ordenEtapa, TEXTO_AVANCE } from "@/lib/avance";
import { ETAPA_TEXTO, PLATAFORMA_TEXTO, TIPO_TRABAJO_TEXTO } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";
import type { EstadoCliente } from "./acciones";

type Cliente = Database["public"]["Tables"]["clientes"]["Row"];
type Plan = { id: string; nombre: string };

type Props = {
  accion: (prev: EstadoCliente, fd: FormData) => Promise<EstadoCliente>;
  planes: Plan[];
  /** Sin cliente: alta. Con cliente: ficha (suma etapa, entrega y links de la tienda). */
  cliente?: Cliente;
  emailEditable: boolean;
  textoBoton: string;
  textoPendiente: string;
};

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-5 border-t border-line pt-6">
      <legend className="font-display float-left mb-1 text-[1.05rem] font-semibold">{titulo}</legend>
      <div className="clear-both grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function FormCliente({ accion, planes, cliente, emailEditable, textoBoton, textoPendiente }: Props) {
  const [estado, enviar] = useActionState(accion, null);
  // Tras un error se muestran los valores que se mandaron; si no, los guardados.
  const v = (campo: keyof Cliente) => estado?.valores?.[campo] ?? (cliente?.[campo] as string | null) ?? "";
  const err = (campo: string) => estado?.errores?.[campo];
  const mantenimiento = estado?.valores ? estado.valores.mantenimiento_activo === "on" : Boolean(cliente?.mantenimiento_activo);
  // Al elegir una etapa siguiente aparece el aviso para el cliente.
  const [etapaElegida, setEtapa] = useState<string>(cliente?.etapa ?? "formulario");
  const avanza = Boolean(cliente) && ordenEtapa(etapaElegida) > ordenEtapa(cliente!.etapa);
  const textoAvance = TEXTO_AVANCE[etapaElegida as Cliente["etapa"]];
  const [avisar, setAvisar] = useState(true);
  // key: al guardar, el formulario se vuelve a montar con los valores nuevos.
  const key = JSON.stringify(estado?.valores ?? cliente ?? {});

  return (
    <form key={key} action={enviar} className="flex flex-col gap-8">
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      {estado?.ok && <Aviso tono="ok">{estado.ok}</Aviso>}

      <Seccion titulo="Cliente">
        <Field label="Nombre del cliente" required error={err("nombre")} hint="Así lo saludamos: “Hola, Ana”.">
          {(p) => <Input {...p} name="nombre" defaultValue={v("nombre")} autoComplete="off" />}
        </Field>
        {emailEditable ? (
          <Field label="Mail" required error={err("email")} hint="Le llega la invitación para elegir su contraseña.">
            {(p) => <Input {...p} name="email" type="email" defaultValue={v("email")} autoComplete="off" />}
          </Field>
        ) : (
          <Field label="Mail" required hint="No se cambia porque ya tiene cuenta.">
            {(p) => <Input {...p} value={cliente?.email} disabled readOnly />}
          </Field>
        )}
        <Field label="Rubro" error={err("rubro")}>
          {(p) => <Input {...p} name="rubro" defaultValue={v("rubro")} placeholder="Panadería, ropa, deco…" />}
        </Field>
      </Seccion>

      <Seccion titulo="Tienda">
        <Field label="Nombre de la tienda" required error={err("nombre_tienda")}>
          {(p) => <Input {...p} name="nombre_tienda" defaultValue={v("nombre_tienda")} />}
        </Field>
        <Field
          label="Tipo de trabajo"
          required
          error={err("tipo_trabajo")}
          hint="Decide qué preguntas del formulario le aparecen."
        >
          {(p) => (
            <Select {...p} name="tipo_trabajo" defaultValue={v("tipo_trabajo") || "tienda_nueva"}>
              {Object.entries(TIPO_TRABAJO_TEXTO).map(([id, nombre]) => (
                <option key={id} value={id}>
                  {nombre}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Plataforma" required error={err("plataforma")}>
          {(p) => (
            <Select {...p} name="plataforma" defaultValue={v("plataforma")}>
              <option value="" disabled>
                Elegí una
              </option>
              {Object.entries(PLATAFORMA_TEXTO).map(([id, nombre]) => (
                <option key={id} value={id}>
                  {nombre}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field
          label="Carpeta de Drive para las fotos"
          error={err("link_drive")}
          hint="Creala, compartila con el mail de Google del cliente y pegá el link."
          className="sm:col-span-2"
        >
          {(p) => <Input {...p} name="link_drive" type="url" defaultValue={v("link_drive")} placeholder="https://drive.google.com/…" />}
        </Field>
        {cliente && (
          <>
            <Field label="Etapa" required error={err("etapa")}>
              {(p) => (
                <Select {...p} name="etapa" defaultValue={v("etapa")} onChange={(e) => setEtapa(e.target.value)}>
                  {Object.entries(ETAPA_TEXTO).map(([id, nombre]) => (
                    <option key={id} value={id}>
                      {nombre}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field
              label="Fecha de entrega"
              error={err("fecha_entrega")}
              hint="Se completa sola al pasar a Publicada. Desde acá corren los 30 días sin mantenimiento."
            >
              {(p) => <Input {...p} name="fecha_entrega" type="date" defaultValue={v("fecha_entrega")} />}
            </Field>
            {avanza && (
              <div className="flex flex-col gap-4 rounded-brand bg-gold-soft p-5 sm:col-span-2">
                <Checkbox
                  name="avisar"
                  label="Avisarle al cliente en la plataforma y por correo"
                  hint="De lunes a viernes de 8 a 18 el correo sale al guardar. Si no, a las 8:00 del próximo día hábil."
                  checked={avisar}
                  onChange={(e) => setAvisar(e.target.checked)}
                />
                {avisar && (
                  <div key={etapaElegida} className="flex flex-col gap-4">
                    <Field label="Título del aviso" required error={err("aviso_titulo")} hint="También es el asunto del correo.">
                      {(p) => <Input {...p} name="aviso_titulo" defaultValue={estado?.valores?.aviso_titulo ?? textoAvance.titulo} maxLength={150} />}
                    </Field>
                    <Field label="Texto del aviso">
                      {(p) => <Textarea {...p} name="aviso_texto" defaultValue={estado?.valores?.aviso_texto ?? textoAvance.texto} maxLength={1000} />}
                    </Field>
                  </div>
                )}
              </div>
            )}
            <Field label="Link de la tienda" error={err("url_tienda")}>
              {(p) => <Input {...p} name="url_tienda" type="url" defaultValue={v("url_tienda")} placeholder="https://" />}
            </Field>
            <Field label="Link del panel de administración" error={err("url_admin_tienda")}>
              {(p) => <Input {...p} name="url_admin_tienda" type="url" defaultValue={v("url_admin_tienda")} placeholder="https://" />}
            </Field>
            <Field label="Dominio" error={err("dominio")}>
              {(p) => <Input {...p} name="dominio" defaultValue={v("dominio")} placeholder="mitienda.com.ar" />}
            </Field>
          </>
        )}
      </Seccion>

      <Seccion titulo="Plan">
        <Field label="Plan" required error={err("plan_id")}>
          {(p) => (
            <Select {...p} name="plan_id" defaultValue={v("plan_id")}>
              <option value="" disabled>
                Elegí uno
              </option>
              {planes.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.nombre}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Checkbox
          name="mantenimiento_activo"
          defaultChecked={mantenimiento}
          label="Mantenimiento activo"
          hint="Tienda: si paga el mantenimiento. Planes con mensualidad: si está al día. Sin mantenimiento, el acceso vence 30 días después de la entrega."
          className="sm:col-span-2"
        />
      </Seccion>

      <div className="border-t border-line pt-6">
        <BotonEnviar pendiente={textoPendiente}>{textoBoton}</BotonEnviar>
      </div>
    </form>
  );
}
