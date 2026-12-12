import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Seccion } from "@/components/cliente/en-preparacion";
import { getMiCliente } from "@/lib/cliente";
import { createClient } from "@/lib/supabase/server";
import { FormDatos } from "./form-datos";

export const metadata: Metadata = { title: "Tus datos" };

export default function PaginaFormulario() {
  return (
    <div className="flex flex-col gap-6">
      <Link href="/pendientes" className="self-start text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
        ← Pendientes
      </Link>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Contenido />
      </Suspense>
    </div>
  );
}

async function Contenido() {
  const { cliente } = await getMiCliente();
  const supabase = await createClient();
  const [{ data: preguntas }, { data: respuestas }, { data: pendiente }] = await Promise.all([
    // RLS devuelve solo las activas de su plan y plataforma.
    supabase.from("preguntas").select("id, texto, ayuda, tipo, opciones, obligatoria").order("orden"),
    supabase.from("respuestas").select("pregunta_id, valor").eq("cliente_id", cliente.id),
    supabase.from("pendientes").select("estado").eq("cliente_id", cliente.id).eq("tipo", "formulario").limit(1).maybeSingle(),
  ]);
  const enviado = pendiente?.estado === "completado";

  return (
    <Seccion
      eyebrow={cliente.nombre_tienda}
      titulo={enviado ? "Tus datos" : `Arranquemos con ${cliente.nombre_tienda}`}
      bajada={
        enviado
          ? "Ya nos mandaste tus datos. Si algo cambió, corregilo y guardá."
          : `Hola, ${cliente.nombre}. Con estos datos configuramos los cobros y la facturación de tu tienda. Podés guardar y seguir después.`
      }
    >
      {preguntas?.length ? (
        <FormDatos
          preguntas={preguntas}
          respuestas={Object.fromEntries((respuestas ?? []).map((r) => [r.pregunta_id, r.valor]))}
          enviado={enviado}
        />
      ) : (
        <p className="text-muted">Por ahora no hay datos para completar.</p>
      )}
    </Seccion>
  );
}
