import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { guardarNovedad } from "../acciones";
import { FormNovedad, type NovedadInicial } from "../form-novedad";

export const metadata: Metadata = { title: "Nueva novedad" };

export default function PaginaNuevaNovedad({ searchParams }: PageProps<"/admin/novedades/nueva">) {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link href="/admin/novedades" className="text-[0.88rem] font-medium text-gold-text underline underline-offset-4">
          ← Novedades
        </Link>
        <Eyebrow>Novedades</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Agregar una novedad</h1>
      </header>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Formulario searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Formulario({ searchParams }: Pick<PageProps<"/admin/novedades/nueva">, "searchParams">) {
  await requireStaff();
  const { tutorial: idTutorial } = await searchParams;
  const supabase = await createClient();
  const [{ data: planes }, { data: tutoriales }] = await Promise.all([
    supabase.from("planes").select("id, nombre, orden").order("orden"),
    supabase.from("tutoriales").select("id, titulo, descripcion, plan_minimo, plataformas").eq("publicado", true).order("titulo"),
  ]);
  // Desde "Avisar a los clientes" en Tutoriales: llega armada con los datos del video.
  const t = tutoriales?.find((x) => x.id === idTutorial);
  const minimo = planes?.find((p) => p.id === t?.plan_minimo)?.orden ?? 0;
  const conVideo = (planes ?? []).filter((p) => p.orden >= minimo);
  const inicial: NovedadInicial | undefined = t && {
    titulo: `Nuevo video: ${t.titulo}`.slice(0, 150),
    texto: t.descripcion,
    enlace: `/tutoriales/${t.id}`,
    planes: conVideo.length < (planes?.length ?? 0) ? conVideo.map((p) => p.id) : null,
    plataformas: t.plataformas,
  };
  return <FormNovedad accion={guardarNovedad.bind(null, null)} planes={planes ?? []} tutoriales={tutoriales ?? []} novedad={inicial} />;
}
