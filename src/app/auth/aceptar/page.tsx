import type { Metadata } from "next";
import { Logo } from "@/components/ui/logo";
import { AceptarInvitacion } from "./aceptar-invitacion";

export const metadata: Metadata = { title: "Bienvenida" };

export default function PaginaAceptar() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="flex w-full max-w-[400px] flex-col gap-8">
        <Logo height={20} />
        <AceptarInvitacion />
      </div>
    </main>
  );
}
