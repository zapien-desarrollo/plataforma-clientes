import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { fechaAr } from "@/lib/catalogo";
import { createClient } from "@/lib/supabase/server";
import { SelectorEstado } from "./selector-estado";

export const metadata: Metadata = { title: "Pedidos de cambios" };

export default function PaginaPedidos() {
  return (
    <>
      <header className="flex flex-col gap-3">
        <Eyebrow>Mantenimiento</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Pedidos de cambios</h1>
        <p className="text-muted">Los que hacen los clientes con mantenimiento desde el chat. Los que faltan terminar van primero.</p>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Lista />
      </Suspense>
    </>
  );
}

const ORDEN = { recibido: 0, en_curso: 1, listo: 2 } as const;

async function Lista() {
  await requireStaff();
  const supabase = await createClient();
  const { data } = await supabase
    .from("pedidos_cambio")
    .select("id, estado, created_at, updated_at, cliente_id, clientes(nombre_tienda), mensajes(texto, adjuntos)")
    .order("created_at", { ascending: false })
    .limit(200);

  const pedidos = (data ?? []).sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado]);
  if (!pedidos.length) return <p className="text-muted">Todavía no hay pedidos de cambios.</p>;

  return (
    <ul className="flex flex-col divide-y divide-line rounded-brand border border-line bg-surface">
      {pedidos.map((p) => (
        <li key={p.id} className={`flex flex-wrap items-start gap-4 px-5 py-4 ${p.estado === "listo" ? "text-muted" : ""}`}>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex flex-wrap items-baseline gap-x-3">
              <Link href={`/admin/clientes/${p.cliente_id}/chat`} className="font-semibold underline-offset-4 hover:underline">
                {p.clientes?.nombre_tienda}
              </Link>
              <span className="text-[0.8rem] text-muted">{fechaAr(p.created_at)}</span>
            </span>
            <p className="line-clamp-3 text-[0.92rem] whitespace-pre-line">{p.mensajes?.texto || "(solo archivos adjuntos)"}</p>
            {Boolean(p.mensajes?.adjuntos.length) && (
              <span className="text-[0.8rem] text-muted">
                {p.mensajes!.adjuntos.length === 1 ? "1 archivo adjunto" : `${p.mensajes!.adjuntos.length} archivos adjuntos`}
              </span>
            )}
          </div>
          <SelectorEstado key={`${p.id}-${p.estado}`} id={p.id} estado={p.estado} />
        </li>
      ))}
    </ul>
  );
}
