import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";

/** Encabezado de una sección del cliente que todavía se está construyendo. */
export function Seccion({ eyebrow, titulo, bajada, children }: { eyebrow: string; titulo: string; bajada: string; children?: ReactNode }) {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="text-[1.75rem] font-bold tracking-title">{titulo}</h1>
        <p className="text-muted">{bajada}</p>
      </header>
      {children}
    </div>
  );
}
