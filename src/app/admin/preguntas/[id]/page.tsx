import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { guardarPregunta } from "../acciones";
import { FormPregunta } from "../form-pregunta";
import { BorrarPregunta } from "./borrar-pregunta";

export const metadata: Metadata = { title: "Editar pregunta" };

export default function PaginaPregunta({ params }: PageProps<"/admin/preguntas/[id]">) {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link href="/admin/preguntas" className="text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
          ← Preguntas
        </Link>
        <Eyebrow>Formulario</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Editar pregunta</h1>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Formulario params={params} />
      </Suspense>
    </div>
  );
}

async function Formulario({ params }: Pick<PageProps<"/admin/preguntas/[id]">, "params">) {
  await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: pregunta }, { data: planes }, { count: respuestas }] = await Promise.all([
    supabase.from("preguntas").select("*").eq("id", id).maybeSingle(),
    supabase.from("planes").select("id, nombre").order("orden"),
    supabase.from("respuestas").select("pregunta_id", { count: "exact", head: true }).eq("pregunta_id", id),
  ]);
  if (!pregunta) notFound();
  return (
    <>
      <FormPregunta accion={guardarPregunta.bind(null, pregunta.id)} planes={planes ?? []} pregunta={pregunta} />
      <BorrarPregunta id={pregunta.id} texto={pregunta.texto} respuestas={respuestas ?? 0} />
    </>
  );
}
