"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type ItemMenu = { href: string; texto: string };

/** Menú principal. La página actual va marcada con aria-current y una línea dorada. */
export function MenuSecciones({ items, raiz }: { items: ItemMenu[]; raiz: string }) {
  const ruta = usePathname();
  const actual = (href: string) => (href === raiz ? ruta === raiz : ruta === href || ruta.startsWith(`${href}/`));

  return (
    <nav aria-label="Secciones">
      <ul className="-mb-px flex gap-6 overflow-x-auto text-[0.92rem] font-medium">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={actual(item.href) ? "page" : undefined}
              className={cn(
                "block border-b-2 border-transparent py-1 whitespace-nowrap text-muted transition-colors duration-200 ease-brand hover:text-ink",
                "aria-[current=page]:border-gold aria-[current=page]:text-ink",
              )}
            >
              {item.texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
