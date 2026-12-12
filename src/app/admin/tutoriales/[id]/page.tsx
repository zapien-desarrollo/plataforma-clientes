import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { guardarTutorial } from "../acciones";
import { FormTutorial } from "../form-tutorial";
import { BorrarTutorial } from "./borrar-tutorial";

export const metadata: Metadata = { title: "Editar tutorial" };

export default function PaginaTutorial({ params }: PageProps<"/admin/tutoriales/[id]">) {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link href="/admin/tutoriales" className="text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
          ← Tutoriales
        </Link>
        <Eyebrow>Tutoriales</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Editar tutorial</h1>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Formulario params={params} />
      </Suspense>
    </div>
  );
}

async function Formulario({ params }: Pick<PageProps<"/admin/tutoriales/[id]">, "params">) {
  await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: tutorial }, { data: planes }] = await Promise.all([
    supabase.from("tutoriales").select("*").eq("id", id).maybeSingle(),
    supabase.from("planes").select("id, nombre").order("orden"),
  ]);
  if (!tutorial) notFound();
  return (
    <>
      <FormTutorial accion={guardarTutorial.bind(null, tutorial.id)} planes={planes ?? []} tutorial={tutorial} />
      <BorrarTutorial id={tutorial.id} titulo={tutorial.titulo} />
    </>
  );
}
