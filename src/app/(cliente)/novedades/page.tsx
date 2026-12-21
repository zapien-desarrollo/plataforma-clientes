import type { Metadata } from "next";
import { Suspense } from "react";
import { Seccion } from "@/components/cliente/en-preparacion";
import { BotonLeida } from "@/components/novedades/boton-leida";
import { ItemNovedad } from "@/components/novedades/novedad";
import { getNovedades } from "@/lib/novedades";
import { marcarLeidas } from "./acciones";

export const metadata: Metadata = { title: "Novedades" };

export default function PaginaNovedades() {
  return (
    <Seccion eyebrow="Novedades" titulo="Novedades" bajada="Los videos y las mejoras que vamos sumando a tu plataforma.">
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Lista />
      </Suspense>
    </Seccion>
  );
}

async function Lista() {
  const novedades = await getNovedades();
  const nuevas = novedades.filter((n) => n.nueva);
  if (!novedades.length) return <p className="text-muted">Todavía no hay novedades. Cuando sumemos algo, te avisamos acá.</p>;
  return (
    <>
      {nuevas.length > 1 && <BotonLeida accion={marcarLeidas.bind(null, nuevas.map((n) => n.id))} texto="Marcar todas como leídas" />}
      <ul className="flex flex-col divide-y divide-line rounded-brand border border-line bg-surface">
        {novedades.map((n) => (
          <li key={n.id}>
            <ItemNovedad novedad={n} />
          </li>
        ))}
      </ul>
    </>
  );
}
