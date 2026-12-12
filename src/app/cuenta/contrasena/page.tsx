import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { FormContrasena } from "./form-contrasena";

export const metadata: Metadata = { title: "Tu contraseña" };

export default function PaginaContrasena() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="flex w-full max-w-[400px] flex-col gap-8">
        <Logo height={20} />
        <Suspense>
          <FormContrasena />
        </Suspense>
      </div>
    </main>
  );
}
