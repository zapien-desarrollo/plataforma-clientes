import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { fechaAr } from "@/lib/catalogo";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { guardarCliente, reenviarInvitacion } from "../acciones";
import { AvisosAvance } from "../avisos-avance";
import { FormCliente } from "../form-cliente";
import { PendientesCliente } from "../../pendientes/pendientes-cliente";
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
  const [{ data: cliente }, { data: planes }, { data: pendientes }, { data: tutoriales }, { data: respuestas }, { data: correos }] =
    await Promise.all([
      supabase.from("clientes").select("*").eq("id", id).maybeSingle(),
      supabase.from("planes").select("id, nombre").order("orden"),
      supabase
        .from("pendientes")
        .select("id, tipo, titulo, descripcion, tutorial_id, estado, completado_at")
        .eq("cliente_id", id)
        .order("orden"),
      supabase.from("tutoriales").select("id, titulo").order("titulo"),
      supabase.from("respuestas").select("valor, updated_at, preguntas(texto, orden)").eq("cliente_id", id),
      supabase.from("correos").select("*").eq("cliente_id", id).order("created_at", { ascending: false }),
    ]);
  if (!cliente) notFound();
  const { count: sinLeer } = await supabase
    .from("mensajes")
    .select("id", { count: "exact", head: true })
    .eq("cliente_id", cliente.id)
    .eq("de_zapien", false)
    .is("leido_at", null);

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

      <ButtonLink href={`/admin/clientes/${cliente.id}/chat`} variant="dark" size="sm" className="self-start">
        Abrir el chat{sinLeer ? ` (${sinLeer} sin leer)` : ""}
      </ButtonLink>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-brand border border-line bg-surface p-5">
        <div className="flex flex-col gap-1">
          <span className="text-[0.88rem] font-medium">Cuenta</span>
          <EstadoCuenta estado={invitacion} />
        </div>
        {invitacion.tipo !== "activa" && invitacion.tipo !== "desconocido" && (
          <BotonInvitacion accion={reenviarInvitacion.bind(null, cliente.id)} reenviar={invitacion.tipo === "invitado"} />
        )}
      </section>

      <section aria-labelledby="titulo-pendientes" className="flex flex-col gap-4">
        <h2 id="titulo-pendientes" className="text-[1.25rem] font-semibold">
          Pendientes
        </h2>
        <PendientesCliente clienteId={cliente.id} pendientes={pendientes ?? []} tutoriales={tutoriales ?? []} />
      </section>

      <section aria-labelledby="titulo-avisos" className="flex flex-col gap-4">
        <h2 id="titulo-avisos" className="text-[1.25rem] font-semibold">
          Avisos de avance
        </h2>
        <AvisosAvance correos={correos ?? []} />
      </section>

      <section aria-labelledby="titulo-respuestas" className="flex flex-col gap-4">
        <h2 id="titulo-respuestas" className="text-[1.25rem] font-semibold">
          Datos del formulario
        </h2>
        <Respuestas respuestas={respuestas ?? []} />
      </section>

      <h2 className="text-[1.25rem] font-semibold">Datos del cliente</h2>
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
          {estado.enviada && `el ${fechaAr(estado.enviada)}`}
        </span>
      );
    case "activa":
      return (
        <span className="flex items-center gap-2 text-[0.88rem] text-muted">
          <Badge tone="dark">Activa</Badge>
          {estado.ultimoIngreso && `último ingreso el ${fechaAr(estado.ultimoIngreso)}`}
        </span>
      );
    default:
      return <span className="text-[0.88rem] text-muted">No se puede ver el estado: falta la clave secreta en el servidor.</span>;
  }
}

type Respuesta = { valor: string; updated_at: string; preguntas: { texto: string; orden: number } | null };

function Respuestas({ respuestas }: { respuestas: Respuesta[] }) {
  const conValor = respuestas
    .filter((r) => r.valor.trim() && r.preguntas)
    .sort((a, b) => a.preguntas!.orden - b.preguntas!.orden);
  if (!conValor.length) return <p className="text-muted">Todavía no cargó datos.</p>;
  const ultima = conValor.map((r) => r.updated_at).sort().at(-1);

  return (
    <div className="flex flex-col gap-2">
      <dl className="grid rounded-brand border border-line bg-surface sm:grid-cols-[minmax(0,14rem)_1fr]">
        {conValor.map((r) => (
          <div key={r.preguntas!.texto} className="contents">
            <dt className="border-b border-line px-5 pt-3 text-[0.85rem] text-muted sm:pb-3">{r.preguntas!.texto}</dt>
            <dd className="border-b border-line px-5 pb-3 text-[0.92rem] break-words whitespace-pre-line sm:pt-3">{r.valor}</dd>
          </div>
        ))}
      </dl>
      {ultima && <p className="text-[0.82rem] text-muted">Último cambio el {fechaAr(ultima)}.</p>}
    </div>
  );
}
