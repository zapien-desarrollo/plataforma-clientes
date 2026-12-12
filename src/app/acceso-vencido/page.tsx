import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Cuenta } from "@/components/marco/encabezado";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Logo } from "@/components/ui/logo";
import { getAcceso } from "@/lib/auth";
import { fechaCorta } from "@/lib/catalogo";

export const metadata: Metadata = { title: "Tu acceso venció" };

/** Lo único que ve un cliente de Tienda sin mantenimiento después de los 30 días. */
export default function PaginaAccesoVencido() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="flex w-full max-w-[520px] flex-col gap-8">
        <Logo height={20} />
        <Suspense fallback={<p className="text-muted">Cargando…</p>}>
          <Contenido />
        </Suspense>
      </div>
    </main>
  );
}

async function Contenido() {
  const acceso = await getAcceso();
  if (!acceso || acceso.tiene_acceso) redirect("/");

  return (
    <>
      <header className="flex flex-col gap-3">
        <Eyebrow>Tu acceso venció</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Tu tienda sigue siendo tuya</h1>
        <p className="text-muted">
          {acceso.vence_el ? `El ${fechaCorta(acceso.vence_el)} terminaron` : "Terminaron"} los 30 días de soporte que
          venían con tu tienda. La tienda sigue funcionando igual; lo que se cerró es esta plataforma.
        </p>
      </header>
      <div className="flex flex-col gap-3 rounded-brand border border-line bg-surface p-5">
        <p className="font-medium">Sin mantenimiento ya no tenés:</p>
        <ul className="flex list-none flex-col gap-1.5 text-muted">
          <li>— Los tutoriales para usar tu tienda.</li>
          <li>— El chat con soporte de Zapien.</li>
          <li>— Los cambios de fotos, precios y banners.</li>
        </ul>
      </div>
      <p>
        Para seguir viendo los tutoriales y hablar con soporte, activá el mantenimiento. Escribile a Zapien por el
        mismo medio con el que contrataste tu tienda y lo activamos.
      </p>
      <div className="flex items-center gap-4 text-[0.88rem]">
        <Cuenta email="" />
      </div>
    </>
  );
}
