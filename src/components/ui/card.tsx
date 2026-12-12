import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type CardProps = ComponentProps<"div"> & {
  /** Sombra dura: solo para la pieza que hay que destacar en la pantalla. */
  highlight?: boolean;
};

export function Card({ highlight, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-brand border bg-surface p-6",
        highlight ? "border-ink shadow-hard" : "border-line",
        className,
      )}
      {...props}
    />
  );
}
