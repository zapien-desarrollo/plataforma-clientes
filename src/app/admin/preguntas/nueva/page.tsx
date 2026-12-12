import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { guardarPregunta } from "../acciones";
import { FormPregunta } from "../form-pregunta";

export const metadata: Metadata = { title: "Nueva pregunta" };

export default function PaginaNuevaPregunta() {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link href="/admin/preguntas" className="text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
          ← Preguntas
        </Link>
        <Eyebrow>Formulario</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Agregar una pregunta</h1>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Formulario />
      </Suspense>
    </div>
  );
}

async function Formulario() {
  await requireStaff();
  const supabase = await createClient();
  const { data: planes } = await supabase.from("planes").select("id, nombre").order("orden");
  return <FormPregunta accion={guardarPregunta.bind(null, null)} planes={planes ?? []} />;
}
