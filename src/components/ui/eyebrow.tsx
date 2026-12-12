import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Rótulo en mayúsculas espaciadas con la barra diagonal dorada de la Z, como en la landing. */
export function Eyebrow({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "font-display inline-flex items-center gap-2.5 text-[0.72rem] font-medium tracking-eyebrow text-muted uppercase",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="h-[3px] w-[18px] flex-none -skew-x-[40deg] bg-gold" />
      {children}
    </p>
  );
}
