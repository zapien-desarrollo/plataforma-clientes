import type { Metadata } from "next";
import { Suspense } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { FormIngresar } from "./form-ingresar";

export const metadata: Metadata = { title: "Ingresar" };

export default function PaginaIngresar() {
  return (
    <>
      <header className="flex flex-col gap-3">
        <Eyebrow>Plataforma de clientes</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">Ingresá a tu cuenta</h1>
      </header>
      {/* Lee ?siguiente= y ?error= de la URL */}
      <Suspense>
        <FormIngresar />
      </Suspense>
    </>
  );
}
