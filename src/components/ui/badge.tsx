import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "gold" | "dark" | "danger";

const tones: Record<Tone, string> = {
  neutral: "border-line bg-paper text-muted",
  gold: "border-gold-soft bg-gold-soft text-gold-text",
  dark: "border-ink bg-ink text-paper",
  danger: "border-danger bg-surface text-danger",
};

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-brand border px-2 py-0.5 text-[0.72rem] font-semibold tracking-[0.06em] uppercase",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
