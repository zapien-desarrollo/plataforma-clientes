import { Suspense } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireClienteConAcceso } from "@/lib/auth";
import { ETAPA_TEXTO, fechaCorta } from "@/lib/catalogo";
import { createClient } from "@/lib/supabase/server";

// Inicio provisorio: la versión completa (próximo paso, barra de etapas, accesos rápidos) es la fase 3.
export default function Inicio() {
  return (
    <Suspense fallback={<p className="text-muted">Cargando…</p>}>
      <Bienvenida />
    </Suspense>
  );
}

async function Bienvenida() {
  const { acceso } = await requireClienteConAcceso();
  const supabase = await createClient();
  const { data: cliente } = await supabase
    .from("clientes")
    .select("nombre, nombre_tienda, etapa")
    .eq("id", acceso.cliente_id)
    .single();

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Eyebrow>{cliente?.nombre_tienda}</Eyebrow>
        <h1 className="text-[clamp(1.8rem,3vw,2.4rem)] font-bold tracking-title">Hola, {cliente?.nombre}</h1>
        <p className="text-muted">
          Tu tienda está en la etapa <strong className="font-semibold text-ink">{cliente && ETAPA_TEXTO[cliente.etapa]}</strong>.
          Pronto vas a ver acá tus pendientes, los tutoriales y el chat con Zapien.
        </p>
      </header>
      {acceso.vence_el && (
        <Aviso>Tu acceso vence el {fechaCorta(acceso.vence_el)}. Para seguir después, activá el mantenimiento.</Aviso>
      )}
    </div>
  );
}
