import Link from "next/link";
import type { Novedad } from "@/lib/novedades";
import { ItemNovedad } from "./novedad";

const MAXIMO = 2;

/** Las novedades sin leer, arriba en Inicio. Sin nuevas no ocupa lugar: quedan en /novedades. */
export function NovedadesInicio({ nuevas }: { nuevas: Novedad[] }) {
  if (!nuevas.length) return null;
  const resto = nuevas.length - MAXIMO;
  return (
    <section aria-labelledby="titulo-novedades" className="flex flex-col gap-4">
      <h2 id="titulo-novedades" className="text-[1.05rem] font-semibold">
        Novedades
      </h2>
      <ul className="flex flex-col divide-y divide-line rounded-brand border border-line bg-surface">
        {nuevas.slice(0, MAXIMO).map((n) => (
          <li key={n.id}>
            <ItemNovedad novedad={n} nivel="h3" />
          </li>
        ))}
      </ul>
      {resto > 0 && (
        <Link href="/novedades" className="self-start text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
          {resto === 1 ? "Ver 1 novedad más" : `Ver ${resto} novedades más`}
        </Link>
      )}
    </section>
  );
}
