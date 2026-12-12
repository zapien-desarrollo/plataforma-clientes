import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-brand border border-line-strong bg-surface px-3.5 py-2.5 text-[0.95rem] text-ink " +
  "placeholder:text-muted transition-colors duration-200 ease-brand " +
  "hover:border-ink focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ink " +
  "aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-paper disabled:text-muted";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-28 resize-y", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(control, "pr-9", className)} {...props} />;
}

/** Casilla con su texto al lado. */
export function Checkbox({
  label,
  hint,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <input
        id={id}
        type="checkbox"
        className="mt-1 h-4 w-4 flex-none cursor-pointer rounded-brand border-line-strong accent-ink"
        {...props}
      />
      <label htmlFor={id} className="flex cursor-pointer flex-col text-[0.92rem] leading-snug">
        <span className="font-medium">{label}</span>
        {hint && <span className="text-[0.82rem] text-muted">{hint}</span>}
      </label>
    </div>
  );
}

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** Recibe el id y los atributos de accesibilidad para pasarle al control. */
  children: (control: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
    required?: boolean;
  }) => ReactNode;
};

/** Etiqueta + control + ayuda o error, conectados para lectores de pantalla. */
export function Field({ label, hint, error, required, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[0.88rem] font-medium text-ink">
        {label}
        {!required && <span className="font-normal text-muted"> (opcional)</span>}
      </label>
      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        required,
      })}
      {hint && !error && (
        <p id={hintId} className="text-[0.82rem] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-[0.82rem] font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
