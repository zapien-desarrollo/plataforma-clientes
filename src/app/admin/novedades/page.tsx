import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { fechaAr, PLATAFORMA_TEXTO } from "@/lib/catalogo";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Novedades" };

const MENSAJES: Record<string, string> = {
  publicada: "Novedad publicada. Tus clientes la ven al entrar.",
  guardada: "Novedad guardada.",
  borrador: "La novedad pasó a borrador: los clientes ya no la ven.",
  borrada: "Novedad borrada.",
};

export default function PaginaNovedadesAdmin({ searchParams }: PageProps<"/admin/novedades">) {
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <Eyebrow>Novedades</Eyebrow>
          <h1 className="text-[1.75rem] font-bold tracking-title">Novedades</h1>
          <p className="text-muted">Avisos que el cliente ve en Inicio al entrar, hasta que toca “Entendido”.</p>
        </div>
        <ButtonLink href="/admin/novedades/nueva" size="sm">
          Agregar una novedad
        </ButtonLink>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Lista({ searchParams }: Pick<PageProps<"/admin/novedades">, "searchParams">) {
  await requireStaff();
  const { ok } = await searchParams;
  const supabase = await createClient();
  const [{ data: novedades, error }, { data: planes }] = await Promise.all([
    supabase
      .from("novedades")
      .select("id, titulo, planes, plataformas, publicada_at, novedades_vistas(vista_at)")
      // Las de un solo cliente (avance de su tienda) se ven en su ficha.
      .is("cliente_id", null)
      .order("publicada_at", { ascending: false, nullsFirst: true })
      .order("created_at", { ascending: false }),
    supabase.from("planes").select("id, nombre").order("orden"),
  ]);
  const nombres = (ids: string[]) => (planes ?? []).filter((p) => ids.includes(p.id)).map((p) => p.nombre).join(", ");

  if (error) return <Aviso tono="error">No se pudieron cargar las novedades. Recargá la página.</Aviso>;

  return (
    <>
      {typeof ok === "string" && MENSAJES[ok] && <Aviso tono="ok">{MENSAJES[ok]}</Aviso>}
      {!novedades.length ? (
        <p className="text-muted">Todavía no hay novedades. Agregá una cuando subas un video o sumes algo a la plataforma.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-brand border border-line bg-surface">
          {novedades.map((n) => {
            const leida = n.novedades_vistas.filter((v) => n.publicada_at && new Date(v.vista_at) >= new Date(n.publicada_at)).length;
            return (
              <li key={n.id} className="flex items-center gap-4 px-4 py-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Link href={`/admin/novedades/${n.id}`} className="font-semibold break-words underline-offset-4 hover:underline">
                    {n.titulo}
                  </Link>
                  <span className="text-[0.82rem] text-muted">
                    {n.publicada_at && `${fechaAr(n.publicada_at)} · `}
                    {n.planes ? nombres(n.planes) : "Todos los planes"} · {n.plataformas?.length ? n.plataformas.map((p) => PLATAFORMA_TEXTO[p]).join(", ") : "Todas las plataformas"}
                    {n.publicada_at && ` · ${leida === 1 ? "La leyó 1 cliente" : leida ? `La leyeron ${leida} clientes` : "Nadie la leyó todavía"}`}
                  </span>
                </div>
                <Badge tone={n.publicada_at ? "dark" : "neutral"}>{n.publicada_at ? "Publicada" : "Borrador"}</Badge>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
