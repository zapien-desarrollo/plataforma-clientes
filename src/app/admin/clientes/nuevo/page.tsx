import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { crearCliente } from "../acciones";
import { FormCliente } from "../form-cliente";

export const metadata: Metadata = { title: "Alta de cliente" };

export default function PaginaNuevoCliente() {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link href="/admin" className="text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
          ← Clientes
        </Link>
        <Eyebrow>Alta</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Dar de alta un cliente</h1>
        <p className="text-muted">
          Al guardar le mandamos un mail para que elija su contraseña, y le creamos sus primeros pendientes.
        </p>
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
  return (
    <FormCliente
      accion={crearCliente}
      planes={planes ?? []}
      emailEditable
      textoBoton="Guardar y mandar invitación"
      textoPendiente="Guardando…"
    />
  );
}
