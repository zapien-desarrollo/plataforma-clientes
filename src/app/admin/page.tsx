import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { ETAPA_TEXTO, PLATAFORMA_TEXTO } from "@/lib/catalogo";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Clientes" };

export default function PaginaClientes() {
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <Eyebrow>Panel</Eyebrow>
          <h1 className="text-[1.75rem] font-bold tracking-title">Clientes</h1>
        </div>
        <ButtonLink href="/admin/clientes/nuevo" size="sm">
          Dar de alta un cliente
        </ButtonLink>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando clientes…</p>}>
        <ListaClientes />
      </Suspense>
    </>
  );
}

async function ListaClientes() {
  await requireStaff();
  const supabase = await createClient();

  const [{ data: clientes, error }, { data: pendientes }, { data: sinLeer }] = await Promise.all([
    supabase
      .from("clientes")
      .select("id, nombre, nombre_tienda, plataforma, etapa, mantenimiento_activo, usuario_id, planes(nombre)")
      .order("created_at", { ascending: false }),
    supabase.from("pendientes").select("cliente_id").eq("estado", "pendiente"),
    supabase.from("mensajes").select("cliente_id").eq("de_zapien", false).is("leido_at", null),
  ]);

  if (error) {
    return <p className="text-danger">No pudimos cargar los clientes. Recargá la página.</p>;
  }
  if (!clientes?.length) {
    return (
      <p className="text-muted">
        Todavía no hay clientes. Usá “Dar de alta un cliente” para cargar el primero y mandarle la invitación.
      </p>
    );
  }

  const contar = (filas: { cliente_id: string }[] | null) =>
    (filas ?? []).reduce<Record<string, number>>((acc, f) => ({ ...acc, [f.cliente_id]: (acc[f.cliente_id] ?? 0) + 1 }), {});
  const porPendientes = contar(pendientes);
  const porMensajes = contar(sinLeer);

  return (
    <div className="overflow-x-auto rounded-brand border border-line bg-surface">
      <table className="w-full min-w-[760px] text-left text-[0.9rem]">
        <thead className="border-b border-line text-[0.75rem] tracking-[0.06em] text-muted uppercase">
          <tr>
            <th className="px-4 py-3 font-semibold">Cliente</th>
            <th className="px-4 py-3 font-semibold">Plan</th>
            <th className="px-4 py-3 font-semibold">Plataforma</th>
            <th className="px-4 py-3 font-semibold">Etapa</th>
            <th className="px-4 py-3 text-right font-semibold">Pendientes</th>
            <th className="px-4 py-3 text-right font-semibold">Mensajes</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((c) => (
            <tr key={c.id} className="border-b border-line last:border-0 hover:bg-paper">
              <td className="px-4 py-3">
                <Link href={`/admin/clientes/${c.id}`} className="font-semibold underline-offset-4 hover:underline">
                  {c.nombre_tienda}
                </Link>
                <span className="block text-muted">{c.nombre}</span>
                {!c.usuario_id && (
                  <Badge tone="gold" className="mt-1">
                    Sin invitación
                  </Badge>
                )}
              </td>
              <td className="px-4 py-3">
                {c.planes?.nombre}
                {c.mantenimiento_activo && <span className="block text-muted">Con mantenimiento</span>}
              </td>
              <td className="px-4 py-3">{PLATAFORMA_TEXTO[c.plataforma]}</td>
              <td className="px-4 py-3">{ETAPA_TEXTO[c.etapa]}</td>
              <td className="px-4 py-3 text-right tabular-nums">{porPendientes[c.id] ?? 0}</td>
              <td className="px-4 py-3 text-right tabular-nums">
                <Link href={`/admin/clientes/${c.id}/chat`} className="inline-flex items-center gap-2 text-[0.85rem] font-medium text-gold-text underline-offset-4 hover:underline">
                  {porMensajes[c.id] ? <Badge tone="dark">{porMensajes[c.id]}</Badge> : null}
                  Chat
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
