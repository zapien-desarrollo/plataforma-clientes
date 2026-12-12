import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";

/** Barra superior: logo, menú de la sección y, a la derecha, la cuenta. */
export function Encabezado({ inicio, menu, cuenta }: { inicio: string; menu?: ReactNode; cuenta?: ReactNode }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4">
        <Link href={inicio} aria-label="Inicio">
          <Logo height={18} />
        </Link>
        <div className="order-last w-full sm:order-none sm:w-auto">{menu}</div>
        <div className="ml-auto flex items-center">{cuenta}</div>
      </div>
    </header>
  );
}
