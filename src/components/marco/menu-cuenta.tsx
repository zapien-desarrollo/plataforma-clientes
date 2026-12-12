import Link from "next/link";
import { salir } from "@/app/(acceso)/acciones";

const item =
  "block w-full px-4 py-2.5 text-left text-[0.9rem] text-ink no-underline transition-colors duration-200 ease-brand hover:bg-paper focus-visible:bg-paper";

/**
 * Menú de la cuenta (arriba a la derecha). Es una lista corta de links que se recorre con Tab,
 * así que va como popover nativo, sin roles de menú: Esc y el clic afuera lo cierran solos.
 */
export function MenuCuenta({ nombre, email, links }: { nombre: string; email: string; links: { href: string; texto: string }[] }) {
  return (
    <div className="relative">
      <button
        type="button"
        popoverTarget="menu-cuenta"
        data-seccion="cuenta"
        className="menu-cuenta-boton flex cursor-pointer items-center gap-2 rounded-brand border border-line px-3 py-1.5 text-[0.88rem] font-medium transition-colors duration-200 ease-brand hover:border-ink"
      >
        <span className="max-w-[14ch] truncate">{nombre}</span>
        <span aria-hidden className="text-[0.7rem] text-muted">
          ▾
        </span>
        <span className="sr-only">: menú de la cuenta</span>
      </button>
      <div id="menu-cuenta" popover="auto" className="menu-cuenta min-w-60 rounded-brand border border-ink bg-surface py-2 shadow-hard">
        <p className="border-b border-line px-4 pt-1 pb-3 text-[0.82rem] text-muted">{email}</p>
        <nav aria-label="Cuenta" className="py-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={item}>
              {l.texto}
            </Link>
          ))}
        </nav>
        <form action={salir} className="border-t border-line pt-1">
          <button type="submit" className={`${item} cursor-pointer`}>
            Salir
          </button>
        </form>
      </div>
    </div>
  );
}
