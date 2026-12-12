import type { Metadata } from "next";
import { Suspense } from "react";
import { AvisoHorario } from "@/components/chat/aviso-horario";
import { Chat } from "@/components/chat/chat";
import { CAMPOS_MENSAJE } from "@/components/chat/tipos";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getMiCliente } from "@/lib/cliente";
import { mensajeQuiero } from "@/lib/planes";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Soporte" };

export default function PaginaSoporte({ searchParams }: PageProps<"/soporte">) {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Eyebrow>Soporte</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Hablá con Zapien</h1>
        <AvisoHorario />
      </header>
      <Suspense fallback={<p className="text-muted">Cargando la conversación…</p>}>
        <Conversacion searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Conversacion({ searchParams }: Pick<PageProps<"/soporte">, "searchParams">) {
  const { usuario, cliente, acceso } = await getMiCliente();
  const { quiero } = await searchParams;
  const textoInicial = typeof quiero === "string" ? await mensajeQuiero(quiero, acceso.plan_efectivo) : null;
  const supabase = await createClient();
  const [{ data: mensajes }, { data: pedidos }] = await Promise.all([
    supabase.from("mensajes").select(CAMPOS_MENSAJE).eq("cliente_id", cliente.id).order("created_at", { ascending: false }).limit(200),
    supabase.from("pedidos_cambio").select("id, mensaje_id, estado").eq("cliente_id", cliente.id),
  ]);

  return (
    <>
      {acceso.mantenimiento_activo && (
        <p className="text-[0.9rem] text-muted">
          Con tu mantenimiento podés pedirnos cambios de fotos, precios y banners: tocá “Pedir un cambio” abajo del chat.
        </p>
      )}
      <Chat
        clienteId={cliente.id}
        usuarioId={usuario.id}
        soyZapien={false}
        mensajesIniciales={(mensajes ?? []).reverse()}
        pedidosIniciales={pedidos ?? []}
        puedePedirCambio={acceso.mantenimiento_activo}
        otroNombre="Zapien"
        textoInicial={textoInicial ?? undefined}
      />
    </>
  );
}
