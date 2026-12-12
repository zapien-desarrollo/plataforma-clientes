import type { Metadata } from "next";
import { Cuenta } from "@/components/marco/encabezado";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Cuenta sin tienda" };

/** Usuario con sesión pero sin ficha de cliente (por ejemplo, si el admin la borró). */
export default function PaginaSinFicha() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="flex w-full max-w-[460px] flex-col gap-8">
        <Logo height={20} />
        <header className="flex flex-col gap-3">
          <Eyebrow>Tu cuenta</Eyebrow>
          <h1 className="text-[1.75rem] font-bold tracking-title">Tu cuenta todavía no tiene una tienda</h1>
          <p className="text-muted">
            Entraste bien, pero no encontramos una tienda asociada a tu mail. Avisale a Zapien para que lo revise.
          </p>
        </header>
        <div className="flex items-center gap-4 text-[0.88rem]">
          <Cuenta email="" />
        </div>
      </div>
    </main>
  );
}
