import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { guardarTutorial } from "../acciones";
import { FormTutorial } from "../form-tutorial";

export const metadata: Metadata = { title: "Nuevo tutorial" };

export default function PaginaNuevoTutorial() {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link href="/admin/tutoriales" className="text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
          ← Tutoriales
        </Link>
        <Eyebrow>Tutoriales</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Agregar un tutorial</h1>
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
  return <FormTutorial accion={guardarTutorial.bind(null, null)} planes={planes ?? []} />;
}
