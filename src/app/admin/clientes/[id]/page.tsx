import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { fechaCorta } from "@/lib/catalogo";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { guardarCliente, reenviarInvitacion } from "../acciones";
import { FormCliente } from "../form-cliente";
import { BotonInvitacion } from "./boton-invitacion";

export const metadata: Metadata = { title: "Ficha de cliente" };

export default function PaginaCliente({ params, searchParams }: PageProps<"/admin/clientes/[id]">) {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <Link href="/admin" className="text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
        ← Clientes
      </Link>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Ficha params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Ficha({ params, searchParams }: Pick<PageProps<"/admin/clientes/[id]">, "params" | "searchParams">) {
  await requireStaff();
  const { id } = await params;
  const query = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const [{ data: cliente }, { data: planes }] = await Promise.all([
    supabase.from("clientes").select("*").eq("id", id).maybeSingle(),
    supabase.from("planes").select("id, nombre").order("orden"),
  ]);
  if (!cliente) notFound();

  const invitacion = await estadoInvitacion(cliente.usuario_id);

  return (
    <>
      <header className="flex flex-col gap-3">
        <Eyebrow>Ficha</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">{cliente.nombre_tienda}</h1>
        <p className="text-muted">
          {cliente.nombre} · {cliente.email}
        </p>
      </header>

      {query.alta === "ok" && <Aviso tono="ok">Cliente guardado. Le mandamos la invitación a {cliente.email}.</Aviso>}
      {query.invitacion === "error" && (
        <Aviso tono="error">El cliente quedó guardado, pero no se pudo mandar la invitación. Probá de nuevo desde acá.</Aviso>
      )}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-brand border border-line bg-surface p-5">
        <div className="flex flex-col gap-1">
          <span className="text-[0.88rem] font-medium">Cuenta</span>
          <EstadoCuenta estado={invitacion} />
        </div>
        {invitacion.tipo !== "activa" && invitacion.tipo !== "desconocido" && (
          <BotonInvitacion accion={reenviarInvitacion.bind(null, cliente.id)} reenviar={invitacion.tipo === "invitado"} />
        )}
      </section>

      <FormCliente
        accion={guardarCliente.bind(null, cliente.id)}
        planes={planes ?? []}
        cliente={cliente}
        emailEditable={!cliente.usuario_id}
        textoBoton="Guardar cambios"
        textoPendiente="Guardando…"
      />
    </>
  );
}

type Invitacion =
  | { tipo: "sin_invitar" }
  | { tipo: "invitado"; enviada: string | null }
  | { tipo: "activa"; ultimoIngreso: string | null }
  | { tipo: "desconocido" };

/** Si el cliente ya eligió su contraseña. Solo se ve con la clave secreta (Auth no es accesible por RLS). */
async function estadoInvitacion(usuarioId: string | null): Promise<Invitacion> {
  if (!usuarioId) return { tipo: "sin_invitar" };
  try {
    const { data } = await createAdminClient().auth.admin.getUserById(usuarioId);
    const u = data.user;
    if (!u) return { tipo: "sin_invitar" };
    if (u.last_sign_in_at) return { tipo: "activa", ultimoIngreso: u.last_sign_in_at };
    return { tipo: "invitado", enviada: u.invited_at ?? null };
  } catch {
    return { tipo: "desconocido" };
  }
}

function EstadoCuenta({ estado }: { estado: Invitacion }) {
  switch (estado.tipo) {
    case "sin_invitar":
      return <Badge tone="danger">Sin invitación</Badge>;
    case "invitado":
      return (
        <span className="flex items-center gap-2 text-[0.88rem] text-muted">
          <Badge tone="gold">Invitación enviada</Badge>
          {estado.enviada && `el ${fechaCorta(estado.enviada)}`}
        </span>
      );
    case "activa":
      return (
        <span className="flex items-center gap-2 text-[0.88rem] text-muted">
          <Badge tone="dark">Activa</Badge>
          {estado.ultimoIngreso && `último ingreso el ${fechaCorta(estado.ultimoIngreso)}`}
        </span>
      );
    default:
      return <span className="text-[0.88rem] text-muted">No se puede ver el estado: falta la clave secreta en el servidor.</span>;
  }
}
