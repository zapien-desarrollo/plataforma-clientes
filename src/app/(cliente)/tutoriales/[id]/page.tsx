import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { VideoYoutube } from "@/components/cliente/video-youtube";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getMiCliente } from "@/lib/cliente";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tutorial" };

export default function PaginaTutorial({ params }: PageProps<"/tutoriales/[id]">) {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Link href="/tutoriales" className="self-start text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
        ← Tutoriales
      </Link>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Contenido params={params} />
      </Suspense>
    </div>
  );
}

async function Contenido({ params }: Pick<PageProps<"/tutoriales/[id]">, "params">) {
  await getMiCliente();
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.rpc("mis_tutoriales");
  const lista = data ?? [];
  const t = lista.find((x) => x.id === id);
  if (!t) notFound();

  if (t.bloqueado || !t.youtube_id) {
    return (
      <div className="flex flex-col gap-3">
        <Eyebrow>Tutorial</Eyebrow>
        <h1 className="text-[1.6rem] font-bold tracking-title">{t.titulo}</h1>
        <p className="text-muted">Este tutorial está disponible en {t.plan_minimo_nombre}.</p>
        <Link href="/mi-plan" className="self-start text-[0.9rem] font-medium text-gold-text underline underline-offset-4">
          Ver mi plan
        </Link>
      </div>
    );
  }

  const disponibles = lista.filter((x) => !x.bloqueado && x.youtube_id);
  const siguiente = disponibles[disponibles.findIndex((x) => x.id === t.id) + 1];

  return (
    <article className="flex flex-col gap-6">
      <VideoYoutube id={t.youtube_id} titulo={t.titulo} />
      <header className="flex flex-col gap-2">
        <h1 className="text-[1.6rem] font-bold tracking-title">{t.titulo}</h1>
        {t.descripcion && <p className="whitespace-pre-line text-muted">{t.descripcion}</p>}
      </header>
      <p className="text-[0.9rem] text-muted">
        ¿Te quedó una duda?{" "}
        <Link href="/soporte" className="font-medium text-gold-text underline underline-offset-4">
          Escribinos en Soporte
        </Link>
        .
      </p>
      {siguiente && (
        <div className="border-t border-line pt-5">
          <span className="text-[0.82rem] text-muted">Siguiente</span>
          <Link href={`/tutoriales/${siguiente.id}`} className="block font-semibold underline-offset-4 hover:underline">
            {siguiente.titulo} →
          </Link>
        </div>
      )}
    </article>
  );
}
