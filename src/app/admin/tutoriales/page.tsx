import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { PLATAFORMA_TEXTO } from "@/lib/catalogo";
import { createClient } from "@/lib/supabase/server";
import { miniatura } from "@/lib/youtube";

export const metadata: Metadata = { title: "Tutoriales" };

export default function PaginaTutorialesAdmin({ searchParams }: PageProps<"/admin/tutoriales">) {
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <Eyebrow>Tutoriales</Eyebrow>
          <h1 className="text-[1.75rem] font-bold tracking-title">Tutoriales</h1>
          <p className="text-muted">Cada cliente ve los de su plataforma; los de planes superiores, con candado.</p>
        </div>
        <ButtonLink href="/admin/tutoriales/nuevo" size="sm">
          Agregar un tutorial
        </ButtonLink>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Lista({ searchParams }: Pick<PageProps<"/admin/tutoriales">, "searchParams">) {
  await requireStaff();
  const { guardado } = await searchParams;
  const supabase = await createClient();
  const { data: tutoriales } = await supabase
    .from("tutoriales")
    .select("id, titulo, youtube_id, plataformas, publicado, orden, planes(nombre, orden)")
    .order("orden")
    .order("titulo");

  const ordenados = (tutoriales ?? []).sort((a, b) => (a.planes?.orden ?? 0) - (b.planes?.orden ?? 0) || a.orden - b.orden);

  return (
    <>
      {guardado && (
        <Aviso tono="ok">
          Tutorial guardado.{" "}
          {guardado !== "1" && (
            <Link href={`/admin/novedades/nueva?tutorial=${guardado}`} className="font-semibold underline underline-offset-4">
              Avisar a los clientes
            </Link>
          )}
        </Aviso>
      )}
      {!ordenados.length ? (
        <p className="text-muted">Todavía no hay tutoriales. Subí el video como “No listado” al canal de Zapien y cargalo acá.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-brand border border-line bg-surface">
          {ordenados.map((t) => (
            <li key={t.id} className="flex items-center gap-4 px-4 py-3">
              <Image src={miniatura(t.youtube_id)} alt="" width={96} height={54} className="h-[54px] w-24 flex-none rounded-brand bg-ink object-cover" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Link href={`/admin/tutoriales/${t.id}`} className="font-semibold underline-offset-4 hover:underline">
                  {t.titulo}
                </Link>
                <span className="text-[0.82rem] text-muted">
                  {t.planes?.nombre} · {t.plataformas?.length ? t.plataformas.map((p) => PLATAFORMA_TEXTO[p]).join(", ") : "Todas las plataformas"}
                </span>
              </div>
              <Badge tone={t.publicado ? "dark" : "neutral"}>{t.publicado ? "Publicado" : "Borrador"}</Badge>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
