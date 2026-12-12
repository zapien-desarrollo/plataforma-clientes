import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Seccion } from "@/components/cliente/en-preparacion";
import { VideoYoutube } from "@/components/cliente/video-youtube";
import { Aviso } from "@/components/ui/aviso";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fechaAr } from "@/lib/catalogo";
import { getMiCliente } from "@/lib/cliente";
import { createClient } from "@/lib/supabase/server";
import { completarPendiente } from "./acciones";
import { BotonHecho } from "./boton-hecho";

export const metadata: Metadata = { title: "Pendientes" };

export default function PaginaPendientes({ searchParams }: PageProps<"/pendientes">) {
  return (
    <Seccion eyebrow="Pendientes" titulo="Lo que necesitamos de vos" bajada="Con esto avanzamos con tu tienda. Hacelos en el orden que quieras.">
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </Seccion>
  );
}

async function Lista({ searchParams }: Pick<PageProps<"/pendientes">, "searchParams">) {
  const { cliente, acceso } = await getMiCliente();
  const { formulario } = await searchParams;
  const supabase = await createClient();

  const [{ data: pendientes }, { data: preguntas }, { data: respuestas }] = await Promise.all([
    supabase
      .from("pendientes")
      .select("id, tipo, titulo, descripcion, estado, completado_at, tutoriales(titulo, youtube_id)")
      .eq("cliente_id", cliente.id)
      .order("orden"),
    supabase.from("preguntas").select("id").eq("obligatoria", true),
    supabase.from("respuestas").select("pregunta_id, valor").eq("cliente_id", acceso.cliente_id),
  ]);

  const abiertos = (pendientes ?? []).filter((p) => p.estado === "pendiente");
  const hechos = (pendientes ?? []).filter((p) => p.estado === "completado");
  const respondidas = new Set((respuestas ?? []).filter((r) => r.valor.trim()).map((r) => r.pregunta_id));
  const obligatorias = preguntas ?? [];
  const completas = obligatorias.filter((q) => respondidas.has(q.id)).length;

  return (
    <div className="flex flex-col gap-10">
      {formulario === "enviado" && <Aviso tono="ok">¡Gracias! Recibimos tus datos.</Aviso>}

      {abiertos.length === 0 ? (
        <Card className="flex flex-col gap-1">
          <p className="font-semibold">No tenés nada pendiente.</p>
          <p className="text-[0.9rem] text-muted">Si necesitamos algo más, va a aparecer acá y en tu Inicio.</p>
        </Card>
      ) : (
        <ol className="flex flex-col gap-4">
          {abiertos.map((p) => (
            <li key={p.id}>
              <Card className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-[1.1rem] font-semibold">{p.titulo}</h2>
                  {p.descripcion && <p className="text-[0.92rem] text-muted">{p.descripcion}</p>}
                </div>

                {p.tipo === "formulario" && (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <ButtonLink href="/pendientes/formulario" size="sm">
                      {completas > 0 ? "Seguir completando" : "Completar mis datos"}
                    </ButtonLink>
                    {obligatorias.length > 0 && (
                      <span className="text-[0.88rem] text-muted">
                        {completas} de {obligatorias.length} datos obligatorios
                      </span>
                    )}
                  </div>
                )}

                {p.tipo === "fotos_drive" &&
                  (cliente.link_drive ? (
                    <div className="flex flex-col gap-4">
                      <ol className="flex list-decimal flex-col gap-1 pl-5 text-[0.92rem]">
                        <li>Abrí tu carpeta con la cuenta de Google con la que te la compartimos.</li>
                        <li>Subí las fotos de tus productos (podés arrastrarlas).</li>
                        <li>Cuando termines, avisanos con el botón.</li>
                      </ol>
                      <div className="flex flex-wrap items-start gap-3">
                        <ButtonLink href={cliente.link_drive} target="_blank" rel="noopener noreferrer" variant="ghost" size="sm">
                          Abrir mi carpeta de Drive<span className="sr-only"> (se abre en otra pestaña)</span>
                        </ButtonLink>
                        <BotonHecho accion={completarPendiente.bind(null, p.id)} texto="Ya subí las fotos" />
                      </div>
                    </div>
                  ) : (
                    <p className="text-[0.9rem] text-muted">Estamos preparando tu carpeta de Drive. Cuando esté lista, vas a ver acá el botón para abrirla.</p>
                  ))}

                {(p.tipo === "acceso_colaborador" || p.tipo === "otro") && (
                  <div className="flex flex-col gap-4">
                    {p.tutoriales && (
                      <details className="group">
                        <summary className="cursor-pointer text-[0.9rem] font-medium text-gold-text underline underline-offset-4">
                          Ver cómo se hace
                        </summary>
                        <div className="mt-3">
                          <VideoYoutube id={p.tutoriales.youtube_id} titulo={p.tutoriales.titulo} />
                        </div>
                      </details>
                    )}
                    <BotonHecho accion={completarPendiente.bind(null, p.id)} texto="Ya lo hice" />
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ol>
      )}

      {hechos.length > 0 && (
        <section aria-labelledby="titulo-hechos" className="flex flex-col gap-3">
          <h2 id="titulo-hechos" className="text-[1.05rem] font-semibold">
            Hechos
          </h2>
          <ul className="flex flex-col divide-y divide-line rounded-brand border border-line bg-surface">
            {hechos.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <span className="text-[0.92rem]">{p.titulo}</span>
                <span className="flex items-center gap-3 text-[0.82rem] text-muted">
                  {p.completado_at && fechaAr(p.completado_at)}
                  <Badge tone="dark">Listo</Badge>
                  {p.tipo === "formulario" && (
                    <Link href="/pendientes/formulario" className="font-medium text-gold-text underline underline-offset-4">
                      Ver mis datos
                    </Link>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
