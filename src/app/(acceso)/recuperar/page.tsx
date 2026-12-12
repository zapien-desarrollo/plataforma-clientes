import type { Metadata } from "next";
import { Eyebrow } from "@/components/ui/eyebrow";
import { FormRecuperar } from "./form-recuperar";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function PaginaRecuperar() {
  return (
    <>
      <header className="flex flex-col gap-3">
        <Eyebrow>Plataforma de clientes</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Elegí una contraseña nueva</h1>
        <p className="text-muted">Te mandamos un enlace a tu mail para que la cambies.</p>
      </header>
      <FormRecuperar />
    </>
  );
}
