import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "dark" | "ghost" | "light";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-brand border font-semibold leading-tight " +
  "cursor-pointer select-none no-underline transition-[background-color,color,border-color,transform,box-shadow] " +
  "duration-200 ease-brand disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Un solo botón dorado por pantalla; texto siempre tinta sobre dorado.
  primary:
    "bg-gold border-gold text-ink hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard-sm",
  dark: "bg-ink border-ink text-paper hover:bg-black hover:border-black",
  ghost: "bg-transparent border-line-strong text-ink hover:border-ink hover:bg-surface",
  // Para fondos oscuros.
  light:
    "bg-paper border-paper text-ink hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard-gold",
};

const sizes: Record<Size, string> = {
  md: "px-7 py-[15px] text-[0.94rem]",
  sm: "px-[18px] py-2.5 text-[0.88rem]",
};

type Common = { variant?: Variant; size?: Size; block?: boolean };

export function buttonClasses({ variant = "primary", size = "md", block }: Common = {}) {
  return cn(base, variants[variant], sizes[size], block && "w-full");
}

export function Button({
  variant,
  size,
  block,
  className,
  type = "button",
  ...props
}: Common & ComponentProps<"button">) {
  return (
    <button type={type} className={cn(buttonClasses({ variant, size, block }), className)} {...props} />
  );
}

export function ButtonLink({
  variant,
  size,
  block,
  className,
  ...props
}: Common & ComponentProps<typeof Link>) {
  return <Link className={cn(buttonClasses({ variant, size, block }), className)} {...props} />;
}
