import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { PLATAFORMA_TEXTO } from "@/lib/catalogo";
import { TIPO_PREGUNTA_TEXTO } from "@/lib/formulario";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Preguntas del formulario" };

export default function PaginaPreguntas({ searchParams }: PageProps<"/admin/preguntas">) {
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <Eyebrow>Formulario</Eyebrow>
          <h1 className="text-[1.75rem] font-bold tracking-title">Preguntas del formulario</h1>
          <p className="text-muted">Cada cliente ve las activas de su plan y su plataforma, en este orden.</p>
        </div>
        <ButtonLink href="/admin/preguntas/nueva" size="sm">
          Agregar una pregunta
        </ButtonLink>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Lista({ searchParams }: Pick<PageProps<"/admin/preguntas">, "searchParams">) {
  await requireStaff();
  const { guardada, borrada } = await searchParams;
  const supabase = await createClient();
  const { data: preguntas } = await supabase
    .from("preguntas")
    .select("id, texto, tipo, obligatoria, activa, plataformas, tipos_trabajo, planes(nombre)")
    .order("activa", { ascending: false })
    .order("orden");

  return (
    <>
      {guardada && <Aviso tono="ok">Pregunta guardada.</Aviso>}
      {borrada && <Aviso tono="ok">Pregunta borrada.</Aviso>}
      {!preguntas?.length ? (
        <p className="text-muted">Todavía no hay preguntas.</p>
      ) : (
        <div className="overflow-x-auto rounded-brand border border-line bg-surface">
          <table className="w-full min-w-[820px] text-left text-[0.9rem]">
            <thead className="border-b border-line text-[0.75rem] tracking-[0.06em] text-muted uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Pregunta</th>
                <th className="px-4 py-3 font-semibold">Tipo</th>
                <th className="px-4 py-3 font-semibold">Plan mínimo</th>
                <th className="px-4 py-3 font-semibold">Plataformas</th>
                <th className="px-4 py-3 font-semibold">Para</th>
              </tr>
            </thead>
            <tbody>
              {preguntas.map((q) => (
                <tr key={q.id} className={`border-b border-line last:border-0 hover:bg-paper ${q.activa ? "" : "text-muted"}`}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/preguntas/${q.id}`} className="font-semibold underline-offset-4 hover:underline">
                      {q.texto}
                    </Link>
                    <span className="mt-1 flex gap-2">
                      {q.obligatoria && <Badge>Obligatoria</Badge>}
                      {!q.activa && <Badge tone="danger">Desactivada</Badge>}
                    </span>
                  </td>
                  <td className="px-4 py-3">{TIPO_PREGUNTA_TEXTO[q.tipo]}</td>
                  <td className="px-4 py-3">{q.planes?.nombre}</td>
                  <td className="px-4 py-3">
                    {q.plataformas?.length ? q.plataformas.map((p) => PLATAFORMA_TEXTO[p]).join(", ") : "Todas"}
                  </td>
                  <td className="px-4 py-3">
                    {q.tipos_trabajo?.length
                      ? q.tipos_trabajo.map((t) => (t === "rediseno" ? "Rediseños" : "Tiendas nuevas")).join(", ")
                      : "Todos"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
