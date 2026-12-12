import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Tono = "info" | "error" | "ok";

const tonos: Record<Tono, string> = {
  info: "border-gold-soft bg-gold-soft text-ink",
  error: "border-danger bg-surface text-danger",
  ok: "border-ink bg-surface text-ink",
};

/** Mensaje en línea (error de un formulario, confirmación, aviso de vencimiento). */
export function Aviso({ tono = "info", className, ...props }: ComponentProps<"div"> & { tono?: Tono }) {
  return (
    <div
      role={tono === "error" ? "alert" : "status"}
      className={cn("rounded-brand border px-4 py-3 text-[0.9rem] leading-snug", tonos[tono], className)}
      {...props}
    />
  );
}
