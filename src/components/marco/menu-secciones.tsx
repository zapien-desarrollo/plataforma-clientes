"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type ItemMenu = { href: string; texto: string; contador?: number; contadorTexto?: string };

/** Menú principal. La página actual va marcada con aria-current y una línea dorada. */
export function MenuSecciones({ items, raiz }: { items: ItemMenu[]; raiz: string }) {
  const ruta = usePathname();
  const coincide = (href: string) => ruta === href || ruta.startsWith(`${href}/`);
  // La raíz se marca en sus subpáginas (ej. /admin/clientes/…) si ningún otro item las reclama.
  const actual = (href: string) =>
    href === raiz
      ? ruta === raiz || (raiz !== "/" && coincide(raiz) && !items.some((i) => i.href !== raiz && coincide(i.href)))
      : coincide(href);

  return (
    <nav aria-label="Secciones">
      <ul className="relative -mb-px flex gap-6 overflow-x-auto text-[0.92rem] font-medium">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              data-seccion={item.href}
              aria-current={actual(item.href) ? "page" : undefined}
              className={cn(
                "block border-b-2 border-transparent py-1 whitespace-nowrap text-muted transition-colors duration-200 ease-brand hover:text-ink",
                "aria-[current=page]:border-gold aria-[current=page]:text-ink",
              )}
            >
              {item.texto}
              {item.contador ? (
                <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-brand bg-ink px-1.5 text-[0.72rem] font-semibold text-paper tabular-nums">
                  {item.contador}
                  <span className="sr-only"> {item.contadorTexto ?? "nuevos"}</span>
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
