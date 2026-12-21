import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { guardarNovedad } from "../acciones";
import { FormNovedad } from "../form-novedad";
import { SacarNovedad } from "./sacar-novedad";

export const metadata: Metadata = { title: "Editar novedad" };

export default function PaginaNovedad({ params }: PageProps<"/admin/novedades/[id]">) {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link href="/admin/novedades" className="text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
          ← Novedades
        </Link>
        <Eyebrow>Novedades</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Editar novedad</h1>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Formulario params={params} />
      </Suspense>
    </div>
  );
}

async function Formulario({ params }: Pick<PageProps<"/admin/novedades/[id]">, "params">) {
  await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: novedad }, { data: planes }, { data: tutoriales }] = await Promise.all([
    supabase.from("novedades").select("*").eq("id", id).is("cliente_id", null).maybeSingle(),
    supabase.from("planes").select("id, nombre").order("orden"),
    supabase.from("tutoriales").select("id, titulo, publicado").order("titulo"),
  ]);
  if (!novedad) notFound();
  // Los publicados, más el que ya usa la novedad aunque hoy esté en borrador.
  const opciones = (tutoriales ?? []).filter((t) => t.publicado || novedad.enlace === `/tutoriales/${t.id}`);
  return (
    <>
      <FormNovedad accion={guardarNovedad.bind(null, novedad.id)} planes={planes ?? []} tutoriales={opciones} novedad={novedad} />
      <SacarNovedad id={novedad.id} titulo={novedad.titulo} publicada={Boolean(novedad.publicada_at)} />
    </>
  );
}
