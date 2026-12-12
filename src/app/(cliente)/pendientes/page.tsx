import type { Metadata } from "next";
import { Suspense } from "react";
import { Seccion } from "@/components/cliente/en-preparacion";
import { Card } from "@/components/ui/card";
import { getPendientesAbiertos } from "@/lib/cliente";

export const metadata: Metadata = { title: "Pendientes" };

// Provisorio: en la fase 4 cada pendiente se completa desde acá (formulario, fotos, accesos).
export default function PaginaPendientes() {
  return (
    <Seccion eyebrow="Pendientes" titulo="Lo que necesitamos de vos" bajada="Con esto avanzamos con tu tienda.">
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Lista />
      </Suspense>
    </Seccion>
  );
}

async function Lista() {
  const pendientes = await getPendientesAbiertos();
  if (!pendientes.length) return <p className="text-muted">No tenés nada pendiente.</p>;
  return (
    <ol className="flex flex-col gap-3">
      {pendientes.map((p) => (
        <li key={p.id}>
          <Card className="flex flex-col gap-1 p-5">
            <h2 className="font-semibold">{p.titulo}</h2>
            {p.descripcion && <p className="text-[0.9rem] text-muted">{p.descripcion}</p>}
          </Card>
        </li>
      ))}
    </ol>
  );
}
