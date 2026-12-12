import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Chat } from "@/components/chat/chat";
import { CAMPOS_MENSAJE } from "@/components/chat/tipos";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Chat con el cliente" };

export default function PaginaChatAdmin({ params }: PageProps<"/admin/clientes/[id]/chat">) {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Suspense fallback={<p className="text-muted">Cargando la conversación…</p>}>
        <Conversacion params={params} />
      </Suspense>
    </div>
  );
}

async function Conversacion({ params }: Pick<PageProps<"/admin/clientes/[id]/chat">, "params">) {
  const usuario = await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: cliente }, { data: mensajes }, { data: pedidos }] = await Promise.all([
    supabase.from("clientes").select("id, nombre, nombre_tienda, mantenimiento_activo").eq("id", id).maybeSingle(),
    supabase.from("mensajes").select(CAMPOS_MENSAJE).eq("cliente_id", id).order("created_at", { ascending: false }).limit(200),
    supabase.from("pedidos_cambio").select("id, mensaje_id, estado").eq("cliente_id", id),
  ]);
  if (!cliente) notFound();

  return (
    <>
      <header className="flex flex-col gap-3">
        <Link href={`/admin/clientes/${id}`} className="self-start text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
          ← Ficha de {cliente.nombre_tienda}
        </Link>
        <Eyebrow>Chat</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">{cliente.nombre_tienda}</h1>
        <p className="text-muted">
          {cliente.nombre} · {cliente.mantenimiento_activo ? "con mantenimiento (puede pedir cambios)" : "sin mantenimiento"}
        </p>
      </header>
      <Chat
        clienteId={cliente.id}
        usuarioId={usuario.id}
        soyZapien
        mensajesIniciales={(mensajes ?? []).reverse()}
        pedidosIniciales={pedidos ?? []}
        otroNombre={cliente.nombre}
      />
    </>
  );
}
