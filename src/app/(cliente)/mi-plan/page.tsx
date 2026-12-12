import type { Metadata } from "next";
import { Suspense } from "react";
import { Seccion } from "@/components/cliente/en-preparacion";
import { Card } from "@/components/ui/card";
import { getMiCliente } from "@/lib/cliente";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Mi plan" };

// Provisorio: la comparación con el plan siguiente y "Quiero este plan" llegan en la fase 7.
export default function PaginaMiPlan() {
  return (
    <Suspense fallback={<p className="text-muted">Cargando…</p>}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  const { acceso } = await getMiCliente();
  const supabase = await createClient();
  const { data: plan } = await supabase
    .from("planes")
    .select("nombre, resumen, incluye")
    .eq("id", acceso.plan_efectivo)
    .single();

  return (
    <Seccion eyebrow="Mi plan" titulo={plan?.nombre ?? "Tu plan"} bajada={plan?.resumen ?? ""}>
      {plan?.incluye?.length ? (
        <Card className="flex flex-col gap-3">
          <h2 className="font-semibold">Qué incluye</h2>
          <ul className="flex flex-col gap-1.5 text-[0.92rem] text-muted">
            {plan.incluye.map((i) => (
              <li key={i}>— {i}</li>
            ))}
          </ul>
        </Card>
      ) : null}
      {!acceso.mantenimiento_activo && (
        <p className="text-[0.9rem] text-muted">No tenés el mantenimiento activo.</p>
      )}
    </Seccion>
  );
}
