import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { salir } from "@/app/(acceso)/acciones";

export type ItemMenu = { href: string; texto: string };

/** Barra superior: logo, menú de la sección y, a la derecha, la cuenta. */
export function Encabezado({ inicio, items, cuenta }: { inicio: string; items: ItemMenu[]; cuenta?: ReactNode }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4">
        <Link href={inicio} aria-label="Inicio">
          <Logo height={18} />
        </Link>
        <nav aria-label="Secciones" className="flex flex-wrap gap-5 text-[0.92rem] font-medium">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="text-muted transition-colors hover:text-ink">
              {item.texto}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4 text-[0.88rem]">{cuenta}</div>
      </div>
    </header>
  );
}

/** Mail del usuario y botón para cerrar sesión. */
export function Cuenta({ email }: { email: string }) {
  return (
    <>
      <span className="hidden text-muted sm:inline">{email}</span>
      <form action={salir}>
        <button type="submit" className="cursor-pointer font-medium text-gold-text underline underline-offset-4">
          Salir
        </button>
      </form>
    </>
  );
}
