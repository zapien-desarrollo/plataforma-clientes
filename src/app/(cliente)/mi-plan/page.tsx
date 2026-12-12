import type { Metadata } from "next";
import { Suspense } from "react";
import { Aviso } from "@/components/ui/aviso";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { fechaCorta } from "@/lib/catalogo";
import { getMiCliente } from "@/lib/cliente";
import { getPlanes, linkWhatsapp, mensajeMantenimiento, mensajePlan, type Plan } from "@/lib/planes";

export const metadata: Metadata = { title: "Mi plan" };

export default function PaginaMiPlan() {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Eyebrow>Mi plan</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Lo que incluye tu plan</h1>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Contenido />
      </Suspense>
    </div>
  );
}

async function Contenido() {
  const [{ acceso, cliente }, planes] = await Promise.all([getMiCliente(), getPlanes()]);
  const actual = planes.find((p) => p.id === acceso.plan_efectivo);
  const contratado = planes.find((p) => p.id === acceso.plan_id);
  if (!actual) return <p className="text-muted">No encontramos tu plan. Escribinos en Soporte.</p>;
  const siguiente = planes.find((p) => p.orden > actual.orden);
  // Plan con mensualidad pero sin el mantenimiento al día: en la plataforma cuenta como Tienda.
  const mensualidadPausada = contratado && contratado.id !== actual.id;

  return (
    <>
      <Card highlight className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <p className="text-[0.85rem] text-muted">Tu plan</p>
          <h2 className="text-[1.4rem] font-bold tracking-title">{actual.nombre}</h2>
          {actual.resumen && <p className="text-muted">{actual.resumen}</p>}
        </div>
        <Incluye plan={actual} />
        <Mantenimiento
          plan={actual}
          activo={acceso.mantenimiento_activo}
          venceEl={acceso.vence_el}
          mensualidadPausada={mensualidadPausada ? contratado.nombre : null}
          whatsapp={linkWhatsapp(mensajeMantenimiento(cliente))}
        />
      </Card>

      {siguiente && (
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-[1.15rem] font-semibold">Si querés más: {siguiente.nombre}</h2>
            {siguiente.resumen && <p className="text-muted">{siguiente.resumen}</p>}
          </div>
          <Card className="flex flex-col gap-5">
            <Incluye plan={siguiente} titulo={`Qué suma ${siguiente.nombre}`} />
            <div className="flex flex-wrap items-center gap-4">
              <ButtonLink
                href={linkWhatsapp(mensajePlan(cliente, siguiente.nombre))}
                target="_blank"
                rel="noopener noreferrer"
                variant="ghost"
                size="sm"
              >
                Pedir este plan por WhatsApp
              </ButtonLink>
              <p className="text-[0.85rem] text-muted">Te abre WhatsApp con el mensaje ya escrito. Lo enviás vos.</p>
            </div>
          </Card>
        </section>
      )}
    </>
  );
}

function Incluye({ plan, titulo = "Qué incluye" }: { plan: Plan; titulo?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-[0.95rem] font-semibold">{titulo}</h3>
      <ul className="flex flex-col gap-1.5 text-[0.92rem]">
        {plan.incluye.map((i) => (
          <li key={i} className="flex gap-2.5">
            <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-brand bg-gold" />
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Mantenimiento({
  plan,
  activo,
  venceEl,
  mensualidadPausada,
  whatsapp,
}: {
  plan: Plan;
  activo: boolean;
  venceEl: string | null;
  mensualidadPausada: string | null;
  whatsapp: string;
}) {
  if (activo) {
    return (
      <p className="border-t border-line pt-4 text-[0.92rem]">
        <strong className="font-semibold">Mantenimiento activo.</strong>{" "}
        {plan.mantenimiento_incluido
          ? "Viene con tu mensualidad: soporte y cambios de fotos, precios y banners."
          : "Tenés soporte y podés pedirnos cambios de fotos, precios y banners desde el chat."}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      {mensualidadPausada && (
        <p className="text-[0.92rem]">
          Contrataste {mensualidadPausada}, pero la mensualidad no está activa: por ahora la plataforma te muestra lo de{" "}
          {plan.nombre}.
        </p>
      )}
      <p className="text-[0.92rem]">
        <strong className="font-semibold">Sin mantenimiento.</strong> Con el mantenimiento seguís teniendo los
        tutoriales, el chat con soporte y los cambios de fotos, precios y banners.
      </p>
      {venceEl ? (
        <Aviso>
          Tu acceso a la plataforma vence el {fechaCorta(venceEl)}. Si activás el mantenimiento antes, no se corta.
        </Aviso>
      ) : (
        <p className="text-[0.88rem] text-muted">
          Mientras armamos tu tienda tenés todo. Después de publicada, tenés 30 días de soporte incluidos.
        </p>
      )}
      <div>
        <ButtonLink href={whatsapp} target="_blank" rel="noopener noreferrer" size="sm">
          Activar el mantenimiento por WhatsApp
        </ButtonLink>
      </div>
    </div>
  );
}
