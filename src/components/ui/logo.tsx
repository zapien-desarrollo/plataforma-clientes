import Image from "next/image";
import { cn } from "@/lib/cn";

type LogoProps = {
  /** "claro" = fondo claro (logo en tinta); "oscuro" = fondo oscuro (logo en blanco hueso). */
  on?: "claro" | "oscuro";
  height?: number;
  className?: string;
};

/** Nombre "Zapien" en la versión que corresponde al fondo. */
export function Logo({ on = "claro", height = 20, className }: LogoProps) {
  const src = on === "claro" ? "/marca/zapien-wordmark-ink.png" : "/marca/zapien-wordmark-paper.png";
  return (
    <Image
      src={src}
      alt="Zapien"
      width={Math.round((716 / 125) * height)}
      height={height}
      className={cn("h-auto", className)}
      priority
    />
  );
}

/** Solo la Z: avatar y espacios chicos sobre fondo claro. */
export function Isotipo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/marca/zapien-isotipo-ink.png"
      alt="Zapien"
      width={Math.round((193 / 173) * size)}
      height={size}
      className={className}
    />
  );
}
