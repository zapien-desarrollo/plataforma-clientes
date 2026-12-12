import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Seccion } from "@/components/cliente/en-preparacion";
import { getMiCliente } from "@/lib/cliente";
import { PLATAFORMA_TEXTO } from "@/lib/catalogo";
import { createClient } from "@/lib/supabase/server";
import { miniatura } from "@/lib/youtube";

export const metadata: Metadata = { title: "Tutoriales" };

export default function PaginaTutoriales() {
  return (
    <Suspense fallback={<p className="text-muted">Cargando…</p>}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  const { cliente } = await getMiCliente();
  const supabase = await createClient();
  // La base decide qué ve: los de su plataforma; los de planes superiores sin el video.
  const { data } = await supabase.rpc("mis_tutoriales");
  const disponibles = (data ?? []).filter((t) => !t.bloqueado && t.youtube_id);
  const bloqueados = (data ?? []).filter((t) => t.bloqueado);

  return (
    <Seccion
      eyebrow="Tutoriales"
      titulo="Aprendé a usar tu tienda"
      bajada={`Videos cortos para manejar tu tienda de ${PLATAFORMA_TEXTO[cliente.plataforma]} sin depender de nadie.`}
    >
      {!disponibles.length && !bloqueados.length && (
        <p className="text-muted">Estamos preparando los tutoriales para tu plataforma. Van a aparecer acá.</p>
      )}

      {disponibles.length > 0 && (
        <ul className="grid gap-5 sm:grid-cols-2">
          {disponibles.map((t) => (
            <li key={t.id}>
              <Link
                href={`/tutoriales/${t.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-brand border border-line bg-surface transition-colors duration-200 ease-brand hover:border-ink"
              >
                <span className="relative block aspect-video bg-ink">
                  <Image src={miniatura(t.youtube_id)} alt="" fill sizes="(min-width: 640px) 360px, 100vw" className="object-cover" />
                  <span aria-hidden className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-brand bg-gold text-ink transition-transform duration-200 ease-brand group-hover:scale-105">
                      ▶
                    </span>
                  </span>
                </span>
                <span className="flex flex-col gap-1 p-5">
                  <span className="font-semibold">{t.titulo}</span>
                  {t.descripcion && <span className="text-[0.88rem] text-muted">{t.descripcion}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {bloqueados.length > 0 && (
        <section aria-labelledby="titulo-otros-planes" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="titulo-otros-planes" className="text-[1.05rem] font-semibold">
              En otros planes
            </h2>
            <Link href="/mi-plan" className="text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
              Ver mi plan
            </Link>
          </div>
          <ul className="flex flex-col divide-y divide-line rounded-brand border border-line bg-surface">
            {bloqueados.map((t) => (
              <li key={t.id} className="flex items-start gap-4 px-5 py-4">
                <span aria-hidden className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-brand bg-paper text-muted">
                  <Candado />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="font-medium">{t.titulo}</span>
                  <span className="text-[0.85rem] text-muted">Disponible en {t.plan_minimo_nombre}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Seccion>
  );
}

function Candado() {
  return (
    <svg width="14" height="16" viewBox="0 0 14 16" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="1.5" y="7" width="11" height="8" rx="1" />
      <path d="M4 7V4.5a3 3 0 0 1 6 0V7" />
    </svg>
  );
}
